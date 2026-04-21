const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const Project = require('../models/Project');
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

// Get student progress
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    const studentId = req.params.studentId;

    const submissions = await Submission.find({ studentId })
      .populate({ path: 'assignmentId', populate: { path: 'courseId', select: 'courseName' } });

    const projects = await Project.find({ studentId })
      .populate('courseId', 'courseName');

    const totalSubmissions = submissions.length;
    const evaluatedSubmissions = submissions.filter(s => s.status === 'evaluated');
    const avgMarks = evaluatedSubmissions.length > 0
      ? evaluatedSubmissions.reduce((sum, s) => sum + (s.marks || 0), 0) / evaluatedSubmissions.length
      : 0;

    const totalProjects = projects.length;
    const evaluatedProjects = projects.filter(p => p.status === 'evaluated');
    const avgProjectMarks = evaluatedProjects.length > 0
      ? evaluatedProjects.reduce((sum, p) => sum + (p.evaluation?.marks || 0), 0) / evaluatedProjects.length
      : 0;

    res.json({
      submissions,
      projects,
      stats: {
        totalSubmissions,
        evaluatedSubmissions: evaluatedSubmissions.length,
        avgMarks: Math.round(avgMarks * 10) / 10,
        totalProjects,
        evaluatedProjects: evaluatedProjects.length,
        avgProjectMarks: Math.round(avgProjectMarks * 10) / 10
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get overall stats (admin/faculty)
router.get('/overview', auth, authorize('admin', 'faculty'), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty' });
    const totalCourses = await Course.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const pendingEvaluations = await Submission.countDocuments({ status: 'submitted' });
    const evaluatedSubmissions = await Submission.countDocuments({ status: 'evaluated' });

    res.json({
      totalStudents,
      totalFaculty,
      totalCourses,
      totalAssignments,
      totalSubmissions,
      evaluatedSubmissions,
      pendingEvaluations
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;