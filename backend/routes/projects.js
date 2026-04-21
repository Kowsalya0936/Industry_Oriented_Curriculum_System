const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { auth, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/projects';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Get all projects
router.get('/', auth, async (req, res) => {
  try {
    const Course = require('../models/Course');
    let filter = {};

    if (req.user.role === 'student') {
      // Students only see their own projects
      filter.studentId = req.user._id;
    } else if (req.user.role === 'faculty') {
      // Faculty only sees projects from their courses
      const myCourses = await Course.find({ facultyId: req.user._id }, '_id');
      const myCourseIds = myCourses.map(c => c._id);
      filter.courseId = { $in: myCourseIds };
    }
    // Admin sees all (no filter)

    const projects = await Project.find(filter)
      .populate('studentId', 'name email')
      .populate('courseId', 'courseName')
      .populate('evaluation.evaluatedBy', 'name')
      .sort({ submittedAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit project
router.post('/', auth, authorize('student'), upload.single('file'), async (req, res) => {
  try {
    const { projectTitle, description, courseId, githubUrl } = req.body;
    const fileUrl = req.file ? `/uploads/projects/${req.file.filename}` : null;
    const project = new Project({
      projectTitle, description, courseId, githubUrl,
      studentId: req.user._id,
      fileUrl
    });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Evaluate project
router.put('/:id/evaluate', auth, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      {
        evaluation: { marks, feedback, evaluatedBy: req.user._id, evaluatedAt: new Date() },
        status: 'evaluated'
      },
      { new: true }
    ).populate('studentId', 'name email');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;