/**
 * routes/adminRoutes.js
 * -----------------------------------------------------------------------
 * All routes under /admin
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const {
  requireAdminAuth,
  redirectIfAdminLoggedIn
} = require('../middleware/auth');

/**
 * Authentication
 */
router.get(
  '/login',
  redirectIfAdminLoggedIn,
  adminController.showLoginForm
);

router.post(
  '/login',
  adminController.handleLogin
);

router.post(
  '/logout',
  requireAdminAuth,
  adminController.handleLogout
);

/**
 * Dashboard
 */
router.get(
  '/dashboard',
  requireAdminAuth,
  adminController.showDashboard
);

/**
 * Reports
 * Examples:
 * /admin/report/download?type=registered
 * /admin/report/download?type=present
 * /admin/report/download?type=absent
 * /admin/report/download?type=problematic
 */
router.get(
  '/report/download',
  requireAdminAuth,
  adminController.downloadDailyReport
);

module.exports = router;