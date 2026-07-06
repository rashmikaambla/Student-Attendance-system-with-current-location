/**
 * public/js/fingerprint.js
 * --------------------------------------------------------
 * Device Fingerprint + Persistent UUID
 * --------------------------------------------------------
 */

(function (global) {

  // =====================================================
  // Persistent UUID (One UUID per Browser)
  // =====================================================

  function getUUID() {

    let uuid = localStorage.getItem("device_uuid");

    if (!uuid) {

      if (window.crypto && crypto.randomUUID) {
        uuid = crypto.randomUUID();
      } else {
        uuid = "uuid-" + Date.now() + "-" + Math.random().toString(36).substring(2, 12);
      }

      localStorage.setItem("device_uuid", uuid);
    }

    return uuid;
  }

  // =====================================================
  // Detect Operating System
  // =====================================================

  function detectOS(userAgent) {

    if (/Windows NT 10.0/.test(userAgent)) return "Windows 10/11";
    if (/Windows NT/.test(userAgent)) return "Windows";
    if (/Android/.test(userAgent)) return "Android";
    if (/iPhone|iPad|iPod/.test(userAgent)) return "iOS";
    if (/Mac OS X/.test(userAgent)) return "macOS";
    if (/Linux/.test(userAgent)) return "Linux";

    return "Unknown OS";
  }

  // =====================================================
  // Detect Browser
  // =====================================================

  function detectBrowser(userAgent) {

    const edge = userAgent.match(/Edg\/(\d+)/);
    const chrome = userAgent.match(/Chrome\/(\d+)/);
    const firefox = userAgent.match(/Firefox\/(\d+)/);

    if (edge) return `Edge ${edge[1]}`;
    if (chrome) return `Chrome ${chrome[1]}`;
    if (firefox) return `Firefox ${firefox[1]}`;

    if (/Safari/.test(userAgent) && !/Chrome/.test(userAgent))
      return "Safari";

    return "Unknown Browser";
  }

  // =====================================================
  // GPU Information
  // =====================================================

  function getGPU() {

    try {

      const canvas = document.createElement("canvas");

      const gl =
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");

      if (!gl) return "GPU Unknown";

      const debug = gl.getExtension("WEBGL_debug_renderer_info");

      if (!debug) return "GPU Unknown";

      const renderer = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);

      return String(renderer).substring(0, 40);

    } catch {

      return "GPU Unknown";

    }

  }

  // =====================================================
  // Generate Fingerprint
  // =====================================================

  function generateFingerprint() {

    const ua = navigator.userAgent || "";

    const fields = [

      "UUID " + getUUID(),

      detectOS(ua),

      detectBrowser(ua),

      "Platform " + (navigator.platform || "Unknown"),

      "Resolution " + screen.width + "x" + screen.height,

      "CPU " + (navigator.hardwareConcurrency || "Unknown"),

      "Color " + (screen.colorDepth || 24) + "-bit",

      "PixelRatio " + (window.devicePixelRatio || 1),

      "GPU " + getGPU(),

      "Language " + (navigator.language || "Unknown"),

      "Timezone " + Intl.DateTimeFormat().resolvedOptions().timeZone,

      navigator.maxTouchPoints > 0 ? "Touch Yes" : "Touch No"

    ];

    let fingerprint = fields.join(" | ");

    // Maximum 350 characters
    if (fingerprint.length > 350) {
      fingerprint = fingerprint.substring(0, 350);
    }

    return fingerprint;
  }

  // =====================================================
  // Export
  // =====================================================

  global.DeviceFingerprint = {
    generate: generateFingerprint
  };

})(window);