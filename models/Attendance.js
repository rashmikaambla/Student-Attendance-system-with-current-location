/**
 * models/Attendance.js
 * -----------------------------------------------------------------------
 * Represents a single attendance attempt (successful or failed) for a
 * student on a given day, including fingerprint match result and
 * geolocation verification outcome.
 * -----------------------------------------------------------------------
 */

const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    deviceFingerprint: {
      type: String, // fingerprint stored at registration time
      required: true,
    },
    currentFingerprint: {
      type: String, // fingerprint captured at this attendance attempt
      required: true,
    },
    fingerprintMatchPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    attendanceDate: {
      type: String, // YYYY-MM-DD, used for the "once per day" rule
      required: true,
      index: true,
    },
    attendanceTime: {
      type: String, // HH:MM:SS
      required: true,
    },
    attendanceStatus: {
      type: String,
      enum: ['PRESENT', 'DEVICE_MISMATCH', 'OUTSIDE_CAMPUS'],
      required: true,
    },
    insideCampus: {
      type: Boolean,
      default: false,
    },
    distanceFromCampusMeters: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce "one successful attendance per student per day" at the DB level.
// Only applies to PRESENT records so failed attempts can still be logged.
attendanceSchema.index(
  { registrationNumber: 1, attendanceDate: 1 },
  {
    unique: true,
    partialFilterExpression: { attendanceStatus: 'PRESENT' },
  }
);

module.exports = mongoose.model('Attendance', attendanceSchema);
