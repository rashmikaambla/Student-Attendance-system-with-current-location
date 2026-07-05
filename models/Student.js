/**
 * models/Student.js
 * -----------------------------------------------------------------------
 * Represents a registered student and their captured device fingerprint.
 * -----------------------------------------------------------------------
 */

const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: 100,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
      maxlength: 50,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^\d{10}$/, 'Mobile number must be exactly 10 digits'],
    },
    deviceFingerprint: {
      type: String,
      required: [true, 'Device fingerprint is required'],
      trim: true,
      unique: true,
      maxlength: 255,
    },
    registrationDate: {
      type: String, // stored as YYYY-MM-DD for easy filtering/reporting
      required: true,
    },
    registrationTime: {
      type: String, // stored as HH:MM:SS
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Student', studentSchema);
