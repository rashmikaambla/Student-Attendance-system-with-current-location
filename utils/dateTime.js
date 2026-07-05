/**
 * utils/dateTime.js
 * -----------------------------------------------------------------------
 * Small helpers for consistent date/time formatting across the app.
 * All "current date/time" logic is centralized here so the whole system
 * uses one definition of "now" and one date/time string format.
 * -----------------------------------------------------------------------
 */

/**
 * Returns current date as YYYY-MM-DD (server local time).
 */
function getCurrentDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns current time as HH:MM:SS (server local time, 24-hour).
 */
function getCurrentTimeString(date = new Date()) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * Checks whether the current server time falls within the given
 * { hours, minutes } start/end window (inclusive of start, exclusive of end).
 */
function isWithinTimeWindow(start, end, date = new Date()) {
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  const startMinutes = start.hours * 60 + start.minutes;
  const endMinutes = end.hours * 60 + end.minutes;
  return nowMinutes >= startMinutes && nowMinutes < endMinutes;
}

/**
 * Formats a { hours, minutes } object as a human readable 12-hour string,
 * e.g. { hours: 21, minutes: 0 } -> "9:00 PM".
 */
function formatTimeWindowPart(part) {
  const period = part.hours >= 12 ? 'PM' : 'AM';
  let hour12 = part.hours % 12;
  if (hour12 === 0) hour12 = 12;
  const minutes = String(part.minutes).padStart(2, '0');
  return `${hour12}:${minutes} ${period}`;
}

module.exports = {
  getCurrentDateString,
  getCurrentTimeString,
  isWithinTimeWindow,
  formatTimeWindowPart,
};
