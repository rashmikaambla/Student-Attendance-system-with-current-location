/**
 * config/index.js
 * -----------------------------------------------------------------------
 * Central configuration module. All environment variables are read once
 * here and exposed as a single, typed config object. No other file in the
 * project should call `process.env` directly — this keeps configuration
 * consistent and easy to audit.
 * -----------------------------------------------------------------------
 */

require('dotenv').config();

/**
 * Parses "HH:MM" into { hours, minutes } as integers.
 * Falls back to a safe default if parsing fails.
 */
function parseTimeString(value, fallback) {
  if (typeof value === 'string' && /^\d{1,2}:\d{2}$/.test(value)) {
    const [hours, minutes] = value.split(':').map(Number);
    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      return { hours, minutes };
    }
  }
  return fallback;
}

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,

  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/attendance_system',

  session: {
    secret: process.env.SESSION_SECRET || 'insecure_dev_secret_change_me',
    maxAgeMs: 1000 * 60 * 60 * 8, // 8 hours
  },

  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },

  attendanceWindow: {
    start: parseTimeString(process.env.ATTENDANCE_START_TIME, { hours: 9, minutes: 0 }),
    end: parseTimeString(process.env.ATTENDANCE_END_TIME, { hours: 21, minutes: 55 }),
  },

  fingerprint: {
    minMatchPercent: parseFloat(process.env.FINGERPRINT_MIN_MATCH_PERCENT) || 70,
  },

  campus: {
    // PLACEHOLDER coordinates — replace via .env with verified campus values.
    latitude: parseFloat(process.env.CAMPUS_LATITUDE) || 22.5645,
    longitude: parseFloat(process.env.CAMPUS_LONGITUDE) || 72.9289,
    radiusMeters: parseFloat(process.env.CAMPUS_RADIUS_METERS) || 800,
  },
  email: {
    user: process.env.EMAIL,
    password: process.env.EMAIL_PASSWORD,
    rector: process.env.RECTOR_EMAIL,
  },
};

module.exports = config;
