/**
 * routes/studentRoutes.js
 * -----------------------------------------------------------------------
 * All routes under /student
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const studentController = require('../controllers/studentController');
const { requireStudentAuth, redirectIfStudentLoggedIn } = require('../middleware/auth');
const renderValidationErrors = require('../middleware/renderValidationErrors');
const {
  registrationValidationRules,
  loginValidationRules,
  attendanceValidationRules,
  handleValidationErrors,
} = require('../middleware/validators');

// ---- Registration ----
router.get('/register', redirectIfStudentLoggedIn, studentController.showRegistrationForm);
router.post(
  '/register',
  registrationValidationRules,
  renderValidationErrors('student/register', { title: 'Student Registration' }),
  studentController.handleRegistration
);

// ---- Login / Logout ----
router.get('/login', redirectIfStudentLoggedIn, studentController.showLoginForm);
router.post(
  '/login',
  loginValidationRules,
  renderValidationErrors('student/login', { title: 'Student Login' }),
  studentController.handleLogin
);
router.post('/logout', requireStudentAuth, studentController.handleLogout);

// ---- Dashboard (protected) ----
router.get('/dashboard', requireStudentAuth, studentController.showDashboard);

// ---- Attendance (protected, JSON API called via fetch from dashboard) ----
router.post(
  '/attendance',
  requireStudentAuth,
  attendanceValidationRules,
  handleValidationErrors,
  studentController.submitAttendance
);

module.exports = router;
