const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  fileUrl: { type: String },
  content: { type: String },
  marks: { type: Number, default: null },
  feedback: { type: String },
  status: { type: String, enum: ['submitted', 'evaluated', 'late'], default: 'submitted' },
  submittedAt: { type: Date, default: Date.now },
  evaluatedAt: { type: Date }
});

module.exports = mongoose.model('Submission', submissionSchema);
