/**
 * controllers/adminController.js
 * -----------------------------------------------------------------------
 * Handles admin login/logout, dashboard, filtered dashboard view,
 * and PDF report download.
 * -----------------------------------------------------------------------
 */

const config = require('../config');
const adminService = require('../services/adminService');
const reportService = require('../services/reportService');
const { getCurrentDateString } = require('../utils/dateTime');

/**
 * Login Page
 */
function showLoginForm(req, res) {
  res.render('admin/login', {
    title: 'Admin Login',
    error: null,
  });
}

/**
 * Handle Admin Login
 */
function handleLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (
      username === config.admin.username &&
      password === config.admin.password
    ) {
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

/**
 * Logout
 */
function handleLogout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);

    res.clearCookie('connect.sid');
    return res.redirect('/admin/login');
  });
}

/**
 * Admin Dashboard
 */
async function showDashboard(req, res, next) {
  try {

    const selectedDate =
      req.query.date || getCurrentDateString();

    const filter =
      req.query.filter || 'registered';

    const [
      stats,
      details,
      presentStudents,
      absentStudents,
      problematicStudents
    ] = await Promise.all([
      adminService.getDashboardStats(selectedDate),
      adminService.getAttendanceDetailsForDate(selectedDate),
      adminService.getPresentStudents(selectedDate),
      adminService.getAbsentStudents(selectedDate),
      adminService.getProblematicStudents(selectedDate)
    ]);

    let students = [];

    switch (filter) {

      case 'present':
        students = presentStudents;
        break;

      case 'absent':
        students = absentStudents;
        break;

      case 'problematic':
        students = problematicStudents;
        break;

      case 'registered':
      default:
        students = details;
        break;

    }

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',

      stats,

      students,

      details,
      presentStudents,
      absentStudents,
      problematicStudents,

      selectedDate,
      filter
    });

  } catch (err) {
    next(err);
  }
}

/**
 * Download PDF Report
 */
async function downloadDailyReport(req, res, next) {
  try {

    const selectedDate =
      req.query.date || getCurrentDateString();

    const type =
      req.query.type || 'registered';

    const filePath =
      await reportService.generateDailyReport(
        selectedDate,
        type
      );

    return res.download(
      filePath,
      `${type}-report-${selectedDate}.pdf`
    );

  } catch (err) {
    next(err);
  }
}

module.exports = {
  showLoginForm,
  handleLogin,
  handleLogout,
  showDashboard,
  downloadDailyReport
};