/**
 * middleware/auth.js
 * -----------------------------------------------------------------------
 * Session-based route guards. Prevents direct access to protected pages
 * without an active login session.
 * -----------------------------------------------------------------------
 */

/**
 * Requires a logged-in student session. Redirects to student login
 * otherwise.
 */
function requireStudentAuth(req, res, next) {
  if (req.session && req.session.studentRegNo) {
    return next();
  }
  return res.redirect('/student/login');
}

/**
 * Requires an authenticated admin session. Redirects to admin login
 * otherwise.
 */
function requireAdminAuth(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.redirect('/admin/login');
}

/**
 * If a student is already logged in, skip the login page and go
 * straight to the dashboard (nicer UX, not a security boundary).
 */
function redirectIfStudentLoggedIn(req, res, next) {
  if (req.session && req.session.studentRegNo) {
    return res.redirect('/student/dashboard');
  }
  return next();
}

function redirectIfAdminLoggedIn(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin/dashboard');
  }
  return next();
}

module.exports = {
  requireStudentAuth,
  requireAdminAuth,
  redirectIfStudentLoggedIn,
  redirectIfAdminLoggedIn,
};
