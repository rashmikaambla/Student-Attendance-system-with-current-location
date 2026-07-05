/**
 * controllers/adminController.js
 * -----------------------------------------------------------------------
 * Handles admin login/logout, dashboard stats, and daily PDF report
 * generation/download.
 * -----------------------------------------------------------------------
 */

const config = require('../config');
const adminService = require('../services/adminService');
const reportService = require('../services/reportService');
const { getCurrentDateString } = require('../utils/dateTime');

function showLoginForm(req, res) {
  res.render('admin/login', { title: 'Admin Login', error: null });
}

function handleLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (username === config.admin.username && password === config.admin.password) {
      return req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.isAdmin = true;
        req.session.adminUsername = username;
        return res.redirect('/admin/dashboard');
      });
    }

    return res.status(401).render('admin/login', {
      title: 'Admin Login',
      error: 'Invalid admin credentials.',
    });
  } catch (err) {
    next(err);
  }
}

function handleLogout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    return res.redirect('/admin/login');
  });
}

async function showDashboard(req, res, next) {
  try {
    const selectedDate = req.query.date || getCurrentDateString();
    const stats = await adminService.getDashboardStats(selectedDate);
    const details = await adminService.getAttendanceDetailsForDate(selectedDate);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats,
      details,
      selectedDate,
    });
  } catch (err) {
    next(err);
  }
}

async function downloadDailyReport(req, res, next) {
  try {
    const dateString = req.query.date || getCurrentDateString();
    const filePath = await reportService.generateDailyReport(dateString);
    res.download(filePath, `attendance-report-${dateString}.pdf`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showLoginForm,
  handleLogin,
  handleLogout,
  showDashboard,
  downloadDailyReport,
};
