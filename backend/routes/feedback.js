const express = require('express');
const router = express.Router();
const IndustryFeedback = require('../models/IndustryFeedback');
const { auth, authorize } = require('../middleware/auth');

// Get all feedback
router.get('/', auth, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'hr') filter.hrId = req.user._id;
    const feedbacks = await IndustryFeedback.find(filter)
      .populate('hrId', 'name email department')
      .populate('courseId', 'courseName courseCode')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create feedback (hr only)
router.post('/', auth, authorize('hr'), async (req, res) => {
  try {
    const feedback = new IndustryFeedback({ ...req.body, hrId: req.user._id });
    await feedback.save();
    await feedback.populate('courseId', 'courseName courseCode');
    res.status(201).json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update feedback status (admin)
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const feedback = await IndustryFeedback.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('hrId', 'name email').populate('courseId', 'courseName');
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete feedback
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await IndustryFeedback.findByIdAndDelete(req.params.id);
    res.json({ message: 'Feedback deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
