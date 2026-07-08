/**
 * middleware/validators.js
 * -----------------------------------------------------------------------
 * express-validator chains for incoming request validation, plus a
 * shared handler that collects errors into a single readable response.
 * -----------------------------------------------------------------------
 */

const { body, validationResult } = require('express-validator');

const registrationValidationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Student name is required')
    .isLength({ max: 100 })
    .withMessage('Name is too long'),
  body('registrationNumber')
    .trim()
    .notEmpty()
    .withMessage('Registration number is required')
    .isLength({ max: 50 })
    .withMessage('Registration number is too long'),
  body('mobileNumber')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required')
    .matches(/^\d{10}$/)
    .withMessage('Mobile number must be exactly 10 digits'),
  body('deviceFingerprint')
    .trim()
    .notEmpty()
    .withMessage('Device fingerprint could not be generated. Please enable JavaScript and try again.')
    .isLength({ max: 350 })
    .withMessage('Device fingerprint exceeds maximum length'),
];

const loginValidationRules = [
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required'),
];

const attendanceValidationRules = [
  body('currentFingerprint').trim().notEmpty().withMessage('Device fingerprint is required'),
  body('latitude').optional({ nullable: true }).isFloat({ min: -90, max: 90 }),
  body('longitude').optional({ nullable: true }).isFloat({ min: -180, max: 180 }),
];

/**
 * Runs after any validation chain; if errors exist, responds with a
 * JSON 400 (for API-style POSTs) listing the first error message.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  return next();
}

module.exports = {
  registrationValidationRules,
  loginValidationRules,
  attendanceValidationRules,
  handleValidationErrors,
};
