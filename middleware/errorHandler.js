/**
 * middleware/errorHandler.js
 * -----------------------------------------------------------------------
 * Centralized error handling. Any error passed to next(err) anywhere in
 * the app ends up here, so error responses stay consistent and stack
 * traces never leak to the client in production.
 * -----------------------------------------------------------------------
 */

const config = require('../config');

function notFoundHandler(req, res) {
  res.status(404);
  if (req.accepts('html')) {
    return res.render('errors/404', { title: 'Page Not Found' });
  }
  return res.json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err);

  const status = err.status || 500;
  const message =
    config.env === 'production' && status === 500
      ? 'Something went wrong. Please try again later.'
      : err.message;

  res.status(status);

  if (req.accepts('html')) {
    return res.render('errors/500', { title: 'Error', message });
  }
  return res.json({ error: message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
