const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { auth, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/syllabus';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, 'syllabus-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Upload/Update syllabus for a course
router.post('/:courseId/syllabus', auth, authorize('admin'), upload.single('syllabusFile'), async (req, res) => {
  try {
    const { syllabus, skillsTaught, industryAligned } = req.body;
    const syllabusFile = req.file ? `/uploads/syllabus/${req.file.filename}` : undefined;

    const updateData = { syllabus, industryAligned };
    if (syllabusFile) updateData.syllabusFile = syllabusFile;
    if (skillsTaught) updateData.skillsTaught = JSON.parse(skillsTaught);

    const course = await Course.findByIdAndUpdate(req.params.courseId, updateData, { new: true })
      .populate('facultyId', 'name');
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get curriculum overview
router.get('/overview', auth, async (req, res) => {
  try {
    const courses = await Course.find({}, 'courseName courseCode syllabus skillsTaught industryAligned syllabusFile facultyId')
      .populate('facultyId', 'name');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
