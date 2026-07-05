/**
 * utils/fingerprintMatcher.js
 * -----------------------------------------------------------------------
 * The device fingerprint is a single-line, human-readable, pipe-delimited
 * string, e.g.:
 *
 *   "Windows 11 | Chrome 138 | Win64 | 1920x1080 | 8 CPU | 24-bit Color |
 *    Pixel Ratio 1 | GPU Intel UHD | Language en-US | Timezone Asia/Kolkata |
 *    Platform Win32 | Touch False"
 *
 * Rather than comparing the two full strings with a generic algorithm
 * (e.g. Levenshtein), which gives misleading results for structured data
 * (a single differing field can skew the whole-string edit distance),
 * this module splits both fingerprints into their component fields and
 * compares them field-by-field with weights. Fields that rarely change
 * on the same physical device (OS, GPU, platform, screen resolution) are
 * weighted higher; fields that can legitimately vary between sessions on
 * the SAME device (browser minor version, pixel ratio) are weighted lower.
 *
 * NOTE: this is a heuristic similarity check, not a cryptographic or
 * forensic device-identity guarantee. It is intended to catch the case
 * of "a different physical device," not to defeat a determined spoofer.
 * -----------------------------------------------------------------------
 */

// Field order MUST match the order fingerprints are generated in
// (see public/js/fingerprint.js). Weight reflects how much that field
// contributes to the overall similarity score.
const FIELD_WEIGHTS = [
  { name: 'os', weight: 15 }, // e.g. "Windows 11"
  { name: 'browser', weight: 5 }, // e.g. "Chrome 138" (version drifts often)
  { name: 'arch', weight: 10 }, // e.g. "Win64"
  { name: 'resolution', weight: 15 }, // e.g. "1920x1080"
  { name: 'cpuCores', weight: 10 }, // e.g. "8 CPU"
  { name: 'colorDepth', weight: 5 }, // e.g. "24-bit Color"
  { name: 'pixelRatio', weight: 5 }, // e.g. "Pixel Ratio 1"
  { name: 'gpu', weight: 15 }, // e.g. "GPU Intel UHD"
  { name: 'language', weight: 5 }, // e.g. "Language en-US"
  { name: 'timezone', weight: 10 }, // e.g. "Timezone Asia/Kolkata"
  { name: 'platform', weight: 10 }, // e.g. "Platform Win32"
  { name: 'touch', weight: 5 }, // e.g. "Touch False"
];

const TOTAL_WEIGHT = FIELD_WEIGHTS.reduce((sum, f) => sum + f.weight, 0);

/**
 * Splits a pipe-delimited fingerprint string into an array of trimmed
 * field values. Does not throw on malformed input; missing fields are
 * treated as empty strings.
 */
function parseFingerprint(fingerprint) {
  if (typeof fingerprint !== 'string') return [];
  return fingerprint.split('|').map((part) => part.trim().toLowerCase());
}

/**
 * Compares two field values for equality. Case-insensitive, whitespace
 * normalized (already lowercased/trimmed by parseFingerprint).
 */
function fieldsMatch(a, b) {
  return a === b && a !== '';
}

/**
 * Computes weighted similarity percentage (0-100) between two fingerprint
 * strings. If a fingerprint has fewer/more fields than expected, unmatched
 * positions are simply scored as non-matching rather than throwing.
 *
 * Returns { percentage, fieldResults } where fieldResults is an array of
 * { name, matched, storedValue, currentValue } for auditing/debugging.
 */
function calculateFingerprintSimilarity(storedFingerprint, currentFingerprint) {
  const storedFields = parseFingerprint(storedFingerprint);
  const currentFields = parseFingerprint(currentFingerprint);

  let earnedWeight = 0;
  const fieldResults = [];

  FIELD_WEIGHTS.forEach((field, index) => {
    const storedValue = storedFields[index] || '';
    const currentValue = currentFields[index] || '';
    const matched = fieldsMatch(storedValue, currentValue);

    if (matched) {
      earnedWeight += field.weight;
    }

    fieldResults.push({
      name: field.name,
      matched,
      storedValue,
      currentValue,
    });
  });

  const percentage = Math.round((earnedWeight / TOTAL_WEIGHT) * 10000) / 100; // 2 decimal places

  return { percentage, fieldResults };
}

module.exports = {
  calculateFingerprintSimilarity,
  parseFingerprint,
  FIELD_WEIGHTS,
};
