/**
 * services/adminService.js
 * -----------------------------------------------------------------------
 * Aggregation queries backing the Admin Dashboard and daily reports.
 * -----------------------------------------------------------------------
 */

const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { getCurrentDateString } = require('../utils/dateTime');

/**
 * Builds the full set of dashboard statistics for a given date
 * (defaults to today). Date must be in YYYY-MM-DD format.
 */
async function getDashboardStats(dateString) {
  const targetDate = dateString || getCurrentDateString();

  const [totalStudents, attendanceRecords] = await Promise.all([
    Student.countDocuments(),
    Attendance.find({ attendanceDate: targetDate }).lean(),
  ]);

  const presentRecords = attendanceRecords.filter((r) => r.attendanceStatus === 'PRESENT');
  const insideCampusCount = presentRecords.filter((r) => r.insideCampus).length;
  const outsideCampusCount = attendanceRecords.filter((r) => r.attendanceStatus === 'OUTSIDE_CAMPUS').length;
  const deviceMismatchCount = attendanceRecords.filter((r) => r.attendanceStatus === 'DEVICE_MISMATCH').length;

  const presentCount = presentRecords.length;
  const absentCount = Math.max(totalStudents - presentCount, 0);

  return {
    date: targetDate,
    totalStudents,
    todaysAttendanceCount: presentCount,
    studentsInsideCampus: insideCampusCount,
    studentsOutsideCampus: outsideCampusCount,
    deviceChangedAttempts: deviceMismatchCount,
    presentStudents: presentCount,
    absentStudents: absentCount,
  };
}

/**
 * Returns full attendance detail rows for a given date, joined with
 * student names, for use in the admin table and PDF report.
 */
async function getAttendanceDetailsForDate(dateString) {
  const targetDate = dateString || getCurrentDateString();

  const [students, attendanceRecords] = await Promise.all([
    Student.find().lean(),
    Attendance.find({ attendanceDate: targetDate }).lean(),
  ]);

  const attendanceByRegNo = new Map();
  attendanceRecords.forEach((record) => {
    // If multiple records exist (e.g. a mismatch attempt then a later
    // success), prefer PRESENT, otherwise keep the most recent attempt.
    const existing = attendanceByRegNo.get(record.registrationNumber);
    if (!existing || record.attendanceStatus === 'PRESENT') {
      attendanceByRegNo.set(record.registrationNumber, record);
    }
  });

  return students.map((student) => {
    const record = attendanceByRegNo.get(student.registrationNumber);
    return {
      name: student.name,
      registrationNumber: student.registrationNumber,
      attendanceTime: record ? record.attendanceTime : '-',
      attendanceStatus: record ? record.attendanceStatus : 'ABSENT',
      insideCampus: record ? record.insideCampus : false,
      fingerprintMatchPercentage: record ? record.fingerprintMatchPercentage : null,
    };
  });
}

module.exports = {
  getDashboardStats,
  getAttendanceDetailsForDate,
};
