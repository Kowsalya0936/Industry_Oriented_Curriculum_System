const mongoose = require('mongoose');

const industryFeedbackSchema = new mongoose.Schema({
  hrId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  suggestion: { type: String, required: true },
  requiredSkills: [String],
  industryTrends: { type: String },
  rating: { type: Number, min: 1, max: 5 },
  status: { type: String, enum: ['pending', 'reviewed', 'implemented'], default: 'pending' },
  adminResponse: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('IndustryFeedback', industryFeedbackSchema);
