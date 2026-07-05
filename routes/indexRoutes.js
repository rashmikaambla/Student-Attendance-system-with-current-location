/**
 * routes/indexRoutes.js
 * -----------------------------------------------------------------------
 * Root-level routes.
 * -----------------------------------------------------------------------
 */

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  if (req.session && req.session.studentRegNo) {
    return res.redirect('/student/dashboard');
  }
  return res.redirect('/student/login');
});

module.exports = router;
