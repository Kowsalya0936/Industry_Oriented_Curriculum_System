const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'iocs_secret_key_2024';

// Register
router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, role,
      // Student
      registerNumber, department, year,
      // Faculty
      facultyId, specialization,
      // HR
      companyName, position,
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const allowedRoles = ['student', 'faculty', 'hr'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role for self-registration' });
    }

    const userData = { name, email, password, role };

    if (role === 'student') {
      userData.registerNumber = registerNumber;
      userData.department = department;
      userData.year = year;
    } else if (role === 'faculty') {
      userData.facultyId = facultyId;
      userData.department = department;
      userData.specialization = specialization;
    } else if (role === 'hr') {
      userData.companyName = companyName;
      userData.position = position;
    }

    const user = new User(userData);
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

module.exports = router;