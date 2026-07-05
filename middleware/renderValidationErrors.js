/**
 * middleware/renderValidationErrors.js
 * -----------------------------------------------------------------------
 * Like handleValidationErrors, but for full-page form POSTs: re-renders
 * the given view with the first validation error instead of returning
 * JSON. Keeps route files free of duplicated inline validation logic.
 * -----------------------------------------------------------------------
 */

const { validationResult } = require('express-validator');

/**
 * Returns an Express middleware that re-renders `viewPath` with
 * `extraLocals` + { error } if validation failed, otherwise calls next().
 */
function renderValidationErrors(viewPath, extraLocals = {}) {
  return (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render(viewPath, {
        ...extraLocals,
        error: errors.array()[0].msg,
      });
    }
    return next();
  };
}

module.exports = renderValidationErrors;
