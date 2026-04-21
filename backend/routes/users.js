const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get students (admin sees all, faculty sees only students in their courses)
router.get('/students', auth, authorize('admin', 'faculty'), async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const students = await User.find({ role: 'student' }).select('-password').sort({ name: 1 });
      return res.json(students);
    }

    // Faculty: only students enrolled in their courses
    const Course = require('../models/Course');
    const myCourses = await Course.find({ facultyId: req.user._id }, 'enrolledStudents');
    const studentIds = [...new Set(myCourses.flatMap(c => c.enrolledStudents.map(id => id.toString())))];
    const students = await User.find({ _id: { $in: studentIds }, role: 'student' }).select('-password').sort({ name: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all faculty
router.get('/faculty', auth, async (req, res) => {
  try {
    const faculty = await User.find({ role: 'faculty' }).select('-password');
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create user (admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ name, email, password, role, department });
    await user.save();
    const userObj = user.toObject();
    delete userObj.password;
    res.status(201).json(userObj);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, email, department, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, department, role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Enroll student in course
router.post('/:id/enroll', auth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { enrolledCourses: courseId } },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;