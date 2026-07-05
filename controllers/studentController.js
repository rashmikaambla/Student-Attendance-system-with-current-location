/**
 * controllers/studentController.js
 * -----------------------------------------------------------------------
 * Handles all student-facing routes: registration, login/logout,
 * dashboard, and attendance submission.
 * -----------------------------------------------------------------------
 */

const studentService = require('../services/studentService');
const attendanceService = require('../services/attendanceService');
const LoginLog = require('../models/LoginLog');
const config = require('../config');
const { getCurrentDateString, getCurrentTimeString, formatTimeWindowPart } = require('../utils/dateTime');

// ---------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------

function showRegistrationForm(req, res) {
  res.render('student/register', { title: 'Student Registration', error: null });
}

async function handleRegistration(req, res, next) {
  try {
    const { name, registrationNumber, mobileNumber, deviceFingerprint } = req.body;

    await studentService.registerStudent({
      name,
      registrationNumber,
      mobileNumber,
      deviceFingerprint,
    });

    return res.render('student/registerSuccess', {
      title: 'Registration Successful',
      registrationNumber: registrationNumber.trim().toUpperCase(),
    });

  } catch (err) {

    // Registration Number already exists
    if (err instanceof studentService.DuplicateRegistrationError) {
      return res.status(409).render('student/register', {
        title: 'Student Registration',
        error: 'You are already registered.',
      });
    }

    // Device already registered
    if (err instanceof studentService.DuplicateDeviceError) {
      return res.status(409).render('student/register', {
        title: 'Student Registration',
        error: 'This device is already registered.',
      });
    }

    return next(err);
  }
}

// ---------------------------------------------------------------------
// Login / Logout
// ---------------------------------------------------------------------

function showLoginForm(req, res) {
  res.render('student/login', { title: 'Student Login', error: null });
}

async function handleLogin(req, res, next) {
  try {
    const { registrationNumber } = req.body;

    const student = await studentService.findByRegistrationNumber(registrationNumber);

    if (!student) {
      return res.status(404).render('student/login', {
        title: 'Student Login',
        error: 'Registration number not found. Please register first.',
      });
    }

    // Regenerate session on login to prevent session fixation.
    req.session.regenerate(async (err) => {
      if (err) return next(err);

      req.session.studentRegNo = student.registrationNumber;
      req.session.studentName = student.name;

      try {
        await LoginLog.create({
          registrationNumber: student.registrationNumber,
          loginDate: getCurrentDateString(),
          loginTime: getCurrentTimeString(),
          ipAddress: req.ip,
          deviceFingerprint: student.deviceFingerprint,
        });
      } catch (logErr) {
        // Logging failure should never block login itself.
        console.error('[LoginLog] Failed to write login log:', logErr.message);
      }

      return res.redirect('/student/dashboard');
    });
  } catch (err) {
    return next(err);
  }
}

function handleLogout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    return res.redirect('/student/login');
  });
}

// ---------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------

async function showDashboard(req, res, next) {
  try {
    const student = await studentService.findByRegistrationNumber(req.session.studentRegNo);
    if (!student) {
      return res.redirect('/student/login');
    }

    const windowOpen = attendanceService.isAttendanceWindowOpen();
    const alreadyMarked = await attendanceService.getTodaysAttendance(student.registrationNumber);

    res.render('student/dashboard', {
      title: 'Student Dashboard',
      studentName: student.name,
      registrationNumber: student.registrationNumber,
      windowOpen,
      alreadyMarked: Boolean(alreadyMarked),
      windowStartLabel: formatTimeWindowPart(config.attendanceWindow.start),
      windowEndLabel: formatTimeWindowPart(config.attendanceWindow.end),
    });
  } catch (err) {
    next(err);
  }
}

// ---------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------

async function submitAttendance(req, res, next) {
  try {
    const regNo = req.session.studentRegNo;
    if (!regNo) {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }

    if (!attendanceService.isAttendanceWindowOpen()) {
      return res.status(403).json({
        success: false,
        message: `Attendance can only be marked between ${formatTimeWindowPart(
          config.attendanceWindow.start
        )} and ${formatTimeWindowPart(config.attendanceWindow.end)}.`,
      });
    }

    const student = await studentService.findByRegistrationNumber(regNo);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const { currentFingerprint, latitude, longitude } = req.body;

    const result = await attendanceService.submitAttendance({
      registrationNumber: regNo,
      storedFingerprint: student.deviceFingerprint,
      currentFingerprint,
      latitude: latitude !== undefined && latitude !== null ? parseFloat(latitude) : null,
      longitude: longitude !== undefined && longitude !== null ? parseFloat(longitude) : null,
    });

    const httpStatus = result.outcome === 'PRESENT' || result.outcome === 'ALREADY_SUBMITTED' ? 200 : 200;

    return res.status(httpStatus).json({
      success: result.outcome === 'PRESENT',
      outcome: result.outcome,
      message: result.message,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showRegistrationForm,
  handleRegistration,
  showLoginForm,
  handleLogin,
  handleLogout,
  showDashboard,
  submitAttendance,
};
