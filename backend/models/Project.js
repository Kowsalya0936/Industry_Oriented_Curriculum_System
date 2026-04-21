const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  projectTitle: { type: String, required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  description: { type: String, required: true },
  fileUrl: { type: String },
  githubUrl: { type: String },
  evaluation: {
    marks: { type: Number, default: null },
    feedback: { type: String },
    evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    evaluatedAt: { type: Date }
  },
  status: { type: String, enum: ['submitted', 'under_review', 'evaluated'], default: 'submitted' },
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);
