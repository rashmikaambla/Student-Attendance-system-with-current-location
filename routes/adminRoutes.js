/**
 * routes/adminRoutes.js
 * -----------------------------------------------------------------------
 * All routes under /admin
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { requireAdminAuth, redirectIfAdminLoggedIn } = require('../middleware/auth');

router.get('/login', redirectIfAdminLoggedIn, adminController.showLoginForm);
router.post('/login', adminController.handleLogin);
router.post('/logout', requireAdminAuth, adminController.handleLogout);

router.get('/dashboard', requireAdminAuth, adminController.showDashboard);
router.get('/report/download', requireAdminAuth, adminController.downloadDailyReport);

module.exports = router;
