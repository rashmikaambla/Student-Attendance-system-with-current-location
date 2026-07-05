/**
 * services/attendanceService.js
 * -----------------------------------------------------------------------
 * Business logic for attendance:
 * 1. One attendance per day
 * 2. Fingerprint verification
 * 3. Polygon geofence verification
 * 4. Store attendance
 * -----------------------------------------------------------------------
 */

const Attendance = require('../models/Attendance');
const config = require('../config');
const { calculateFingerprintSimilarity } = require('../utils/fingerprintMatcher');
const { isInsideCampus } = require('../utils/geofence');
const {
  getCurrentDateString,
  getCurrentTimeString,
  isWithinTimeWindow
} = require('../utils/dateTime');

function isAttendanceWindowOpen() {
  return isWithinTimeWindow(
    config.attendanceWindow.start,
    config.attendanceWindow.end
  );
}

async function getTodaysAttendance(registrationNumber) {
  const today = getCurrentDateString();

  return Attendance.findOne({
    registrationNumber: registrationNumber.trim().toUpperCase(),
    attendanceDate: today,
    attendanceStatus: {
      $in: ['PRESENT', 'OUTSIDE_CAMPUS']
    }
  });
}

async function submitAttendance({
  registrationNumber,
  storedFingerprint,
  currentFingerprint,
  latitude,
  longitude
}) {

  const regNo = registrationNumber.trim().toUpperCase();
  const today = getCurrentDateString();
  const now = getCurrentTimeString();

  /* -------------------------------------------------- */
  /* Already marked today                               */
  /* -------------------------------------------------- */

  const alreadyMarked = await getTodaysAttendance(regNo);

  if (alreadyMarked) {
    return {
      outcome: "ALREADY_SUBMITTED",
      message: "Attendance already submitted today."
    };
  }

  /* -------------------------------------------------- */
  /* Fingerprint Verification                           */
  /* -------------------------------------------------- */

  const { percentage: matchPercentage } =
    calculateFingerprintSimilarity(
      storedFingerprint,
      currentFingerprint
    );

  if (matchPercentage < config.fingerprint.minMatchPercent) {

    await Attendance.create({
      registrationNumber: regNo,
      deviceFingerprint: storedFingerprint,
      currentFingerprint,
      fingerprintMatchPercentage: matchPercentage,
      latitude,
      longitude,
      attendanceDate: today,
      attendanceTime: now,
      attendanceStatus: "DEVICE_MISMATCH",
      insideCampus: false
    });

    return {
      outcome: "DEVICE_MISMATCH",
      message: "Your registered device does not match.",
      matchPercentage
    };
  }

  /* -------------------------------------------------- */
  /* GPS Check                                          */
  /* -------------------------------------------------- */

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {

    return {
      outcome: "LOCATION_UNAVAILABLE",
      message: "Location unavailable. Enable GPS and try again."
    };
  }

  /* -------------------------------------------------- */
  /* DEBUG                                              */
  /* -------------------------------------------------- */

  console.log("=================================");
  console.log("Student Location");
  console.log("Latitude :", latitude);
  console.log("Longitude:", longitude);

  const geofence = isInsideCampus(latitude, longitude);

  console.log("Geofence Result :", geofence);
  console.log("=================================");

  const insideCampus = geofence.insideCampus;

  /* -------------------------------------------------- */
  /* Outside Campus                                     */
  /* -------------------------------------------------- */

  if (!insideCampus) {

    await Attendance.create({
      registrationNumber: regNo,
      deviceFingerprint: storedFingerprint,
      currentFingerprint,
      fingerprintMatchPercentage: matchPercentage,
      latitude,
      longitude,
      attendanceDate: today,
      attendanceTime: now,
      attendanceStatus: "OUTSIDE_CAMPUS",
      insideCampus: false
    });

    return {
      outcome: "OUTSIDE_CAMPUS",
      message: "You are outside the campus.",
      matchPercentage
    };
  }

  /* -------------------------------------------------- */
  /* PRESENT                                            */
  /* -------------------------------------------------- */

  try {

    await Attendance.create({
      registrationNumber: regNo,
      deviceFingerprint: storedFingerprint,
      currentFingerprint,
      fingerprintMatchPercentage: matchPercentage,
      latitude,
      longitude,
      attendanceDate: today,
      attendanceTime: now,
      attendanceStatus: "PRESENT",
      insideCampus: true
    });

  } catch (err) {

    if (err.code === 11000) {

      return {
        outcome: "ALREADY_SUBMITTED",
        message: "Attendance already submitted today."
      };

    }

    throw err;
  }

  return {
    outcome: "PRESENT",
    message: "Attendance marked successfully.",
    matchPercentage
  };

}

module.exports = {
  isAttendanceWindowOpen,
  getTodaysAttendance,
  submitAttendance
};