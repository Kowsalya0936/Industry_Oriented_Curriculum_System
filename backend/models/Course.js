const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  courseName: { type: String, required: true, trim: true },
  courseCode: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  syllabus: { type: String },
  syllabusFile: { type: String },
  credits: { type: Number, default: 3 },
  duration: { type: String },
  category: { type: String },
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  studyMaterials: [{
    title: { type: String, required: true },
    description: { type: String },
    type: { type: String, enum: ['file', 'youtube', 'video', 'link'], default: 'file' },
    fileUrl: { type: String },
    videoUrl: { type: String },
    youtubeId: { type: String },
    files: [{
      fileName: String,
      fileUrl: String,
      fileSize: String,
    }],
    module: { type: String },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  industryAligned: { type: Boolean, default: false },
  skillsTaught: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);