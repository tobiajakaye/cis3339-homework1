const mongoose = require('mongoose');
const toJSON = require('./toJSON');

// "cis   3339" -> "CIS 3339" so duplicates can't sneak in through spacing/case.
const normalizeCourseId = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toUpperCase() : value;

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required.'],
      unique: true,
      set: normalizeCourseId,
      match: [/^[A-Z0-9][A-Z0-9 -]{1,19}$/, 'Course ID must be 2-20 letters, digits, spaces or dashes (e.g. CIS 3339).'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required.'],
      trim: true,
      maxlength: [120, 'Course name must be 120 characters or fewer.'],
    },
  },
  { timestamps: true, toJSON }
);

courseSchema.statics.normalizeCourseId = normalizeCourseId;

module.exports = mongoose.model('Course', courseSchema);
