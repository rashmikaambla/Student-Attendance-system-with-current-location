/**
 * config/db.js
 * -----------------------------------------------------------------------
 * Establishes and exports the MongoDB connection via Mongoose.
 * -----------------------------------------------------------------------
 */

const mongoose = require('mongoose');
const config = require('./index');

async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(config.mongodbUri);
    console.log(`[DB] MongoDB connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error('[DB] MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
