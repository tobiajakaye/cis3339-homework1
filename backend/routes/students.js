const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');

const router = express.Router();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const str = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');

// GET /api/students?q=term  -> all students, or those whose name contains / ID equals the term
router.get('/', async (req, res) => {
  const q = str(req.query.q);
  const filter = q
    ? { $or: [{ name: { $regex: escapeRegex(q), $options: 'i' } }, { studentId: q }] }
    : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 });
  res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId });
  if (!student) throw new HttpError(404, 'Student not found.');
  res.json(student);
});

// POST /api/students
router.post('/', async (req, res) => {
  const body = req.body || {};
  const data = {
    name: str(body.name),
    studentId: str(body.studentId),
    phone: str(body.phone),
    zip: str(body.zip),
  };
  const missing = Object.entries(data).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    throw new HttpError(400, `Missing required field(s): ${missing.join(', ')}.`);
  }
  if (await Student.exists({ studentId: data.studentId })) {
    throw new HttpError(409, `A student with ID "${data.studentId}" already exists.`);
  }
  const student = await Student.create(data);
  res.status(201).json({ message: 'Student added successfully.', student });
});

// DELETE /api/students/:studentId  (cascades to enrollments)
router.delete('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId });
  if (!student) throw new HttpError(404, 'Student not found or already deleted.');

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();
  res.json({
    message: `Student ${student.name} deleted (${deletedCount} enrollment${deletedCount === 1 ? '' : 's'} removed).`,
    student,
    removedEnrollments: deletedCount,
  });
});

module.exports = router;
