const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');

const router = express.Router();
const str = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');

async function findCourseOr404(rawId) {
  const course = await Course.findOne({ courseId: Course.normalizeCourseId(rawId) });
  if (!course) throw new HttpError(404, 'Course not found.');
  return course;
}

// GET /api/courses
router.get('/', async (_req, res) => {
  const courses = await Course.find().sort({ courseId: 1 });
  res.json(courses);
});

// POST /api/courses
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = { courseId: str(body.courseId), name: str(body.name) };
  const missing = Object.entries(data).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}.`);
  }
  const normalizedId = Course.normalizeCourseId(data.courseId);
  if (await Course.exists({ courseId: normalizedId })) {
    throw new HttpError(409, `A course with ID "${normalizedId}" already exists.`);
  }
  const course = await Course.create(data);
  res.status(201).json({ message: 'Course added successfully.', course });
});

// GET /api/courses/:courseId/students  -> course roster
router.get('/:courseId/students', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const enrollments = await Enrollment.find({ course: course._id }).populate('student');
  const students = enrollments
    .map((e) => e.student)
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json({ course, students });
});

// DELETE /api/courses/:courseId  (cascades to enrollments)
router.delete('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);
  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({
    message: `Course ${course.courseId} deleted (${deletedCount} enrollment${deletedCount === 1 ? '' : 's'} removed).`,
    course,
    removedEnrollments: deletedCount,
  });
});

module.exports = router;
