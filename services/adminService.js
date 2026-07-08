/**
 * services/adminService.js
 * -----------------------------------------------------------------------
 * Admin Dashboard Services
 * - Dashboard Statistics
 * - Present Students
 * - Absent Students
 * - Problematic Students
 * - Attendance Details
 * -----------------------------------------------------------------------
 */

const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const { getCurrentDateString } = require('../utils/dateTime');

/**
 * Dashboard Statistics
 */
async function getDashboardStats(dateString) {

  const targetDate = dateString || getCurrentDateString();

  const [students, attendance] = await Promise.all([
    Student.find().lean(),
    Attendance.find({ attendanceDate: targetDate }).lean()
  ]);

  const totalStudents = students.length;

  const presentStudents = attendance.filter(
    x => x.attendanceStatus === "PRESENT"
  );

  const outsideCampus = attendance.filter(
    x => x.attendanceStatus === "OUTSIDE_CAMPUS"
  );

  const deviceMismatch = attendance.filter(
    x => x.attendanceStatus === "DEVICE_MISMATCH"
  );

  const absentStudents = totalStudents - presentStudents.length;

  return {
    date: targetDate,

    totalStudents,

    todaysAttendanceCount: presentStudents.length,

    studentsInsideCampus: presentStudents.length,

    studentsOutsideCampus: outsideCampus.length,

    deviceChangedAttempts: deviceMismatch.length,

    presentStudents: presentStudents.length,

    absentStudents,

    problematicStudents:
      outsideCampus.length + deviceMismatch.length
  };

}

/**
 * Present Students
 */
async function getPresentStudents(dateString) {

  const targetDate = dateString || getCurrentDateString();

  return Attendance.aggregate([

    {
      $match: {
        attendanceDate: targetDate,
        attendanceStatus: "PRESENT"
      }
    },

    {
      $lookup: {
        from: "students",
        localField: "registrationNumber",
        foreignField: "registrationNumber",
        as: "student"
      }
    },

    {
      $unwind: "$student"
    },

    {
      $project: {
        _id: 0,
        name: "$student.name",
        registrationNumber: 1,
        mobileNumber: "$student.mobileNumber",
        attendanceTime: 1,
        attendanceStatus: 1,
        fingerprintMatchPercentage: 1
      }
    },

    {
      $sort: {
        registrationNumber: 1
      }
    }

  ]);

}

/**
 * Absent Students
 */
async function getAbsentStudents(dateString) {

  const targetDate = dateString || getCurrentDateString();

  const present = await Attendance.find({
    attendanceDate: targetDate,
    attendanceStatus: "PRESENT"
  }).select("registrationNumber");

  const regNos = present.map(x => x.registrationNumber);

  return Student.find({
    registrationNumber: {
      $nin: regNos
    }
  })
    .select("name registrationNumber mobileNumber")
    .sort({ registrationNumber: 1 })
    .lean();

}

/**
 * Problematic Students
 * DEVICE_MISMATCH + OUTSIDE_CAMPUS
 */
async function getProblematicStudents(dateString) {

  const targetDate = dateString || getCurrentDateString();

  return Attendance.aggregate([

    {
      $match: {
        attendanceDate: targetDate,
        attendanceStatus: {
          $in: [
            "DEVICE_MISMATCH",
            "OUTSIDE_CAMPUS"
          ]
        }
      }
    },

    {
      $lookup: {
        from: "students",
        localField: "registrationNumber",
        foreignField: "registrationNumber",
        as: "student"
      }
    },

    {
      $unwind: "$student"
    },

    {
      $project: {
        _id: 0,
        name: "$student.name",
        registrationNumber: 1,
        mobileNumber: "$student.mobileNumber",
        attendanceTime: 1,
        attendanceStatus: 1,
        fingerprintMatchPercentage: 1
      }
    },

    {
      $sort: {
        registrationNumber: 1
      }
    }

  ]);

}

/**
 * Attendance Details
 */
async function getAttendanceDetailsForDate(dateString) {

  const targetDate = dateString || getCurrentDateString();

  const students = await Student.find().lean();

  const attendance = await Attendance.find({
    attendanceDate: targetDate
  }).lean();

  const map = {};

  attendance.forEach(a => {

    if (
      !map[a.registrationNumber] ||
      a.attendanceStatus === "PRESENT"
    ) {
      map[a.registrationNumber] = a;
    }

  });

  return students.map(student => {

    const record = map[student.registrationNumber];

    return {

      name: student.name,

      registrationNumber: student.registrationNumber,

      mobileNumber: student.mobileNumber,

      attendanceTime: record
        ? record.attendanceTime
        : "-",

      attendanceStatus: record
        ? record.attendanceStatus
        : "ABSENT",

      insideCampus: record
        ? record.insideCampus
        : false,

      fingerprintMatchPercentage: record
        ? record.fingerprintMatchPercentage
        : null

    };

  });

}

module.exports = {
  getDashboardStats,
  getAttendanceDetailsForDate,
  getPresentStudents,
  getAbsentStudents,
  getProblematicStudents
};