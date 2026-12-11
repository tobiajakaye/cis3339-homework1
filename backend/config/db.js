const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const RETRY_DELAY_MS = 5000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Creates every collection and index the app needs. Safe to run on every
 * startup: existing collections/indexes are left in place.
 */
async function initializeDatabase() {
  for (const Model of [Student, Course, Enrollment]) {
    await Model.createCollection();
    await Model.syncIndexes();
  }
}

/**
 * Connects to MongoDB, retrying until it succeeds so the web server can stay
 * up (and report a friendly 503) while MongoDB is starting.
 */
async function connectWithRetry(uri) {
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected.'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected.'));

  for (;;) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initializeDatabase();
      console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
      return;
    } catch (err) {
      console.error(`MongoDB connection failed: ${err.message}`);
      console.error(`Make sure MongoDB Community Edition is running. Retrying in ${RETRY_DELAY_MS / 1000}s...`);
      await mongoose.disconnect().catch(() => {});
      await sleep(RETRY_DELAY_MS);
    }
  }
}

const isConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectWithRetry, isConnected };
