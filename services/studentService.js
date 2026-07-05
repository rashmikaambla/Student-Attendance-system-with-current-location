/**
 * services/studentService.js
 * -----------------------------------------------------------------------
 * Business logic for student registration and lookup.
 * -----------------------------------------------------------------------
 */

const Student = require('../models/Student');
const {
  getCurrentDateString,
  getCurrentTimeString,
} = require('../utils/dateTime');

class DuplicateRegistrationError extends Error {
  constructor(message = 'You are already registered.') {
    super(message);
    this.name = 'DuplicateRegistrationError';
  }
}

class DuplicateDeviceError extends Error {
  constructor(message = 'This device is already registered.') {
    super(message);
    this.name = 'DuplicateDeviceError';
  }
}

/**
 * Registers a new student.
 */
async function registerStudent({
  name,
  registrationNumber,
  mobileNumber,
  deviceFingerprint,
}) {

  const normalizedRegNo = registrationNumber.trim().toUpperCase();
  const normalizedFingerprint = deviceFingerprint.trim();

  // Check Registration Number
  const existingStudent = await Student.findOne({
    registrationNumber: normalizedRegNo,
  });

  if (existingStudent) {
    throw new DuplicateRegistrationError();
  }

  // Check Device Fingerprint
  const existingDevice = await Student.findOne({
    deviceFingerprint: normalizedFingerprint,
  });

  if (existingDevice) {
    throw new DuplicateDeviceError();
  }

  const student = new Student({
    name: name.trim(),
    registrationNumber: normalizedRegNo,
    mobileNumber: mobileNumber.trim(),
    deviceFingerprint: normalizedFingerprint,
    registrationDate: getCurrentDateString(),
    registrationTime: getCurrentTimeString(),
  });

  await student.save();

  return student;
}

/**
 * Finds a student by registration number.
 */
async function findByRegistrationNumber(registrationNumber) {

  if (!registrationNumber) {
    return null;
  }

  return Student.findOne({
    registrationNumber: registrationNumber.trim().toUpperCase(),
  });

}

/**
 * Returns total students.
 */
async function countAllStudents() {
  return Student.countDocuments();
}

module.exports = {
  registerStudent,
  findByRegistrationNumber,
  countAllStudents,
  DuplicateRegistrationError,
  DuplicateDeviceError,
};