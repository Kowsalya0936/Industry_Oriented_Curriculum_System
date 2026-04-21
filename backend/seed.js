const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/iocs';

const userSchema = new mongoose.Schema({
  name: String, email: String, password: String, role: String, department: String,
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId }],
  createdAt: { type: Date, default: Date.now }
});

const courseSchema = new mongoose.Schema({
  courseName: String, courseCode: String, description: String,
  facultyId: { type: mongoose.Schema.Types.ObjectId }, syllabus: String,
  credits: Number, duration: String, category: String,
  enrolledStudents: [{ type: mongoose.Schema.Types.ObjectId }],
  studyMaterials: Array, industryAligned: Boolean, skillsTaught: [String],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Course = mongoose.model('Course', courseSchema);

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Course.deleteMany({});

  const hash = async (pw) => bcrypt.hash(pw, 12);

  // Create demo users
  const admin = await User.create({ name: 'Dr. Ramesh Kumar', email: 'admin@iocs.edu', password: await hash('admin123'), role: 'admin', department: 'Administration' });
  const faculty1 = await User.create({ name: 'Prof. Priya Sharma', email: 'faculty@iocs.edu', password: await hash('faculty123'), role: 'faculty', department: 'Computer Science' });
  const faculty2 = await User.create({ name: 'Dr. Anand Raj', email: 'anand@iocs.edu', password: await hash('faculty123'), role: 'faculty', department: 'Data Science' });
  const student1 = await User.create({ name: 'Arjun Nair', email: 'student@iocs.edu', password: await hash('student123'), role: 'student', department: 'B.Tech CSE' });
  const student2 = await User.create({ name: 'Meena Krishnan', email: 'meena@iocs.edu', password: await hash('student123'), role: 'student', department: 'B.Tech CSE' });
  const hr1 = await User.create({ name: 'Vikram Menon', email: 'hr@techcorp.com', password: await hash('hr123456'), role: 'hr', department: 'TechCorp Solutions' });
  const hr2 = await User.create({ name: 'Deepa Iyer', email: 'deepa@infosys.com', password: await hash('hr123456'), role: 'hr', department: 'Infosys Technologies' });

  // Create demo courses
  await Course.create([
    {
      courseName: 'Data Structures & Algorithms', courseCode: 'CS301',
      description: 'Fundamental data structures including arrays, linked lists, trees, graphs, and algorithms for sorting and searching.',
      facultyId: faculty1._id,
      syllabus: 'Week 1-2: Arrays and Strings\nWeek 3-4: Linked Lists\nWeek 5-6: Stacks and Queues\nWeek 7-8: Trees\nWeek 9-10: Graphs\nWeek 11-12: Sorting Algorithms\nWeek 13-14: Dynamic Programming\nWeek 15-16: Final Project',
      credits: 4, duration: '16 weeks', category: 'Core',
      enrolledStudents: [student1._id, student2._id],
      industryAligned: true,
      skillsTaught: ['Python', 'Problem Solving', 'Algorithmic Thinking', 'Time Complexity']
    },
    {
      courseName: 'Machine Learning Fundamentals', courseCode: 'DS401',
      description: 'Introduction to supervised, unsupervised, and reinforcement learning with hands-on Python projects.',
      facultyId: faculty2._id,
      syllabus: 'Week 1-2: Introduction to ML\nWeek 3-4: Linear Regression\nWeek 5-6: Classification Algorithms\nWeek 7-8: Neural Networks\nWeek 9-10: Deep Learning\nWeek 11-12: Model Evaluation',
      credits: 4, duration: '12 weeks', category: 'Elective',
      enrolledStudents: [student1._id],
      industryAligned: true,
      skillsTaught: ['Python', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy']
    },
    {
      courseName: 'Web Development with MERN Stack', courseCode: 'CS402',
      description: 'Full-stack web development using MongoDB, Express.js, React.js and Node.js with real-world projects.',
      facultyId: faculty1._id,
      credits: 3, duration: '14 weeks', category: 'Elective',
      enrolledStudents: [student2._id],
      industryAligned: true,
      skillsTaught: ['React', 'Node.js', 'MongoDB', 'Express', 'REST APIs', 'JWT']
    },
    {
      courseName: 'Database Management Systems', courseCode: 'CS201',
      description: 'Relational and non-relational databases, SQL, normalization, and database design principles.',
      facultyId: faculty2._id,
      credits: 3, duration: '16 weeks', category: 'Core',
      enrolledStudents: [student1._id, student2._id],
      skillsTaught: ['SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Database Design']
    }
  ]);

  console.log('\n✅ Seed completed successfully!');
  console.log('\n📋 Demo Accounts:');
  console.log('┌─────────────────────────────────────────────────────┐');
  console.log('│ Role     │ Email                   │ Password       │');
  console.log('├─────────────────────────────────────────────────────┤');
  console.log('│ Admin    │ admin@iocs.edu           │ admin123       │');
  console.log('│ Faculty  │ faculty@iocs.edu         │ faculty123     │');
  console.log('│ Student  │ student@iocs.edu         │ student123     │');
  console.log('│ HR       │ hr@techcorp.com          │ hr123456       │');
  console.log('└─────────────────────────────────────────────────────┘');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
