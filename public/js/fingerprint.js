/**
 * public/js/fingerprint.js
 * -----------------------------------------------------------------------
 * Generates a plain, human-readable, single-line device fingerprint from
 * browser/device signals. NOT encrypted or hashed, per spec — it must
 * stay readable. Field order here MUST match FIELD_WEIGHTS in
 * utils/fingerprintMatcher.js on the server.
 *
 * Output example:
 *   "Windows 11 | Chrome 138 | Win64 | 1920x1080 | 8 CPU | 24-bit Color |
 *    Pixel Ratio 1 | GPU Intel UHD | Language en-US | Timezone Asia/Kolkata |
 *    Platform Win32 | Touch False"
 * -----------------------------------------------------------------------
 */

(function (global) {
  function detectOS(userAgent) {
    if (/Windows NT 10.0/.test(userAgent)) return 'Windows 10/11';
    if (/Windows NT/.test(userAgent)) return 'Windows';
    if (/Mac OS X/.test(userAgent)) return 'macOS';
    if (/Android/.test(userAgent)) return 'Android';
    if (/iPhone|iPad|iPod/.test(userAgent)) return 'iOS';
    if (/Linux/.test(userAgent)) return 'Linux';
    return 'Unknown OS';
  }

  function detectBrowser(userAgent) {
    const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
    const firefoxMatch = userAgent.match(/Firefox\/(\d+)/);
    const safariMatch = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
    const edgeMatch = userAgent.match(/Edg\/(\d+)/);

    if (edgeMatch) return `Edge ${edgeMatch[1]}`;
    if (chromeMatch) return `Chrome ${chromeMatch[1]}`;
    if (firefoxMatch) return `Firefox ${firefoxMatch[1]}`;
    if (safariMatch) return 'Safari';
    return 'Unknown Browser';
  }

  function getGpuInfo() {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return 'GPU Unknown';
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (!debugInfo) return 'GPU Unknown';
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      // Trim to keep the overall fingerprint under the 255-char limit.
      return `GPU ${String(renderer).slice(0, 40)}`;
    } catch (e) {
      return 'GPU Unknown';
    }
  }

  /**
   * Builds the readable fingerprint string. Field order matters — see
   * header comment.
   */
  function generateFingerprint() {
    const ua = navigator.userAgent || '';

    const os = detectOS(ua);
    const browser = detectBrowser(ua);
    const arch = navigator.platform || 'UnknownArch';
    const resolution = `${screen.width}x${screen.height}`;
    const cpuCores = `${navigator.hardwareConcurrency || 'Unknown'} CPU`;
    const colorDepth = `${screen.colorDepth || 24}-bit Color`;
    const pixelRatio = `Pixel Ratio ${window.devicePixelRatio || 1}`;
    const gpu = getGpuInfo();
    const language = `Language ${navigator.language || 'unknown'}`;
    let timezone = 'Timezone Unknown';
    try {
      timezone = `Timezone ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
    } catch (e) {
      /* keep default */
    }
    const platform = `Platform ${navigator.platform || 'Unknown'}`;
    const touch = `Touch ${navigator.maxTouchPoints > 0 ? 'True' : 'False'}`;

    const fields = [
      os,
      browser,
      arch,
      resolution,
      cpuCores,
      colorDepth,
      pixelRatio,
      gpu,
      language,
      timezone,
      platform,
      touch,
    ];

    let fingerprint = fields.join(' | ');

    // Enforce the ~255 character maximum from the spec.
    if (fingerprint.length > 255) {
      fingerprint = fingerprint.slice(0, 255);
    }

    return fingerprint;
  }

  global.DeviceFingerprint = { generate: generateFingerprint };
})(window);
