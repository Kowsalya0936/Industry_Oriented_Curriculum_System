const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const { auth, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/submissions';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Get submissions
router.get('/', auth, async (req, res) => {
  try {
    const { assignmentId } = req.query;
    let filter = {};
    if (assignmentId) filter.assignmentId = assignmentId;
    if (req.user.role === 'student') filter.studentId = req.user._id;

    const submissions = await Submission.find(filter)
      .populate('studentId', 'name email')
      .populate({ path: 'assignmentId', populate: { path: 'courseId', select: 'courseName' } })
      .sort({ submittedAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit assignment (student)
router.post('/', auth, authorize('student'), upload.single('file'), async (req, res) => {
  try {
    const { assignmentId, content } = req.body;
    const existing = await Submission.findOne({ studentId: req.user._id, assignmentId });
    if (existing) return res.status(400).json({ message: 'Already submitted' });

    const fileUrl = req.file ? `/uploads/submissions/${req.file.filename}` : null;
    const submission = new Submission({
      studentId: req.user._id,
      assignmentId,
      fileUrl,
      content
    });
    await submission.save();
    res.status(201).json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Evaluate submission (faculty/admin)
router.put('/:id/evaluate', auth, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { marks, feedback, status: 'evaluated', evaluatedAt: new Date() },
      { new: true }
    ).populate('studentId', 'name email').populate('assignmentId', 'title');
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
