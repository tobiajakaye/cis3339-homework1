const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');

const router = express.Router();
const str = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');

// GET /api/enrollments  -> every enrollment with student + course details
router.get('/', async (_req, res) => {
  const enrollments = await Enrollment.find().populate('student').populate('course');
  res.json(enrollments.filter((e) => e.student && e.course));
});

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body || {};
  const studentId = str(body.studentId);
  const courseId = str(body.courseId);
  if (!studentId || !courseId) {
    throw new HttpError(400, 'Both a student and a course must be selected.');
  }

  const [student, course] = await Promise.all([
    Student.findOne({ studentId }),
    Course.findOne({ courseId: Course.normalizeCourseId(courseId) }),
  ]);
  if (!student) throw new HttpError(404, `Student "${studentId}" does not exist.`);
  if (!course) throw new HttpError(404, `Course "${courseId}" does not exist.`);

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}.`,
    enrollment: { id: enrollment.id, student, course },
  });
});

module.exports = router;
