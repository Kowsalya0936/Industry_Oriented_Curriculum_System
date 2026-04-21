const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const { auth, authorize } = require('../middleware/auth');

// Get assignments
router.get('/', auth, async (req, res) => {
  try {
    const { courseId } = req.query;
    const Course = require('../models/Course');
    let filter = {};

    if (req.user.role === 'faculty') {
      const myCourses = await Course.find({ facultyId: req.user._id }, '_id');
      const myCourseIds = myCourses.map(c => c._id);
      filter = {
        $or: [
          { facultyId: req.user._id },
          { courseId: { $in: myCourseIds } }
        ]
      };
      if (courseId) filter = { courseId };
    } else if (req.user.role === 'student') {
      // Students only see assignments for courses they are enrolled in
      const enrolledCourses = await Course.find({ enrolledStudents: req.user._id }, '_id');
      const enrolledCourseIds = enrolledCourses.map(c => c._id);
      filter = { courseId: { $in: enrolledCourseIds } };
      if (courseId) filter = { courseId };
    } else {
      if (courseId) filter = { courseId };
    }

    const assignments = await Assignment.find(filter)
      .populate('courseId', 'courseName courseCode')
      .populate('facultyId', 'name')
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single assignment
router.get('/:id', auth, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('courseId', 'courseName courseCode')
      .populate('facultyId', 'name');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create assignment (faculty/admin)
router.post('/', auth, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const assignment = new Assignment({ ...req.body, facultyId: req.user._id });
    await assignment.save();
    await assignment.populate('courseId', 'courseName courseCode');
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update assignment
router.put('/:id', auth, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('courseId', 'courseName courseCode');
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete assignment
router.delete('/:id', auth, authorize('faculty', 'admin'), async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Assignment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;