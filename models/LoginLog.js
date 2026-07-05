/**
 * models/LoginLog.js
 * -----------------------------------------------------------------------
 * Records every login attempt for audit purposes.
 * -----------------------------------------------------------------------
 */

const mongoose = require('mongoose');

const loginLogSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    loginDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    loginTime: {
      type: String, // HH:MM:SS
      required: true,
    },
    ipAddress: {
      type: String,
      default: 'unknown',
    },
    deviceFingerprint: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('LoginLog', loginLogSchema);
