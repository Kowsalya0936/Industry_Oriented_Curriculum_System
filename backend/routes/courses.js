const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/materials';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Get all courses
router.get('/', auth, async (req, res) => {
  try {
    let courses;
    if (req.user.role === 'student') {
      courses = await Course.find().populate('facultyId', 'name email').sort({ createdAt: -1 });
    } else if (req.user.role === 'faculty') {
      courses = await Course.find({ facultyId: req.user._id }).populate('facultyId', 'name email').sort({ createdAt: -1 });
    } else {
      courses = await Course.find().populate('facultyId', 'name email').sort({ createdAt: -1 });
    }
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single course
router.get('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('facultyId', 'name email')
      .populate('enrolledStudents', 'name email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create course (admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    await course.populate('facultyId', 'name email');
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update course
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('facultyId', 'name email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete course
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload study material
router.post('/:id/materials', auth, authorize('faculty', 'admin'), upload.single('file'), async (req, res) => {
  try {
    const { title } = req.body;
    const fileUrl = req.file ? `/uploads/materials/${req.file.filename}` : null;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $push: { studyMaterials: { title, fileUrl } } },
      { new: true }
    );
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Enroll student
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { enrolledStudents: req.user._id } },
      { new: true }
    );
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { enrolledCourses: req.params.id } });
    res.json({ message: 'Enrolled successfully', course });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;