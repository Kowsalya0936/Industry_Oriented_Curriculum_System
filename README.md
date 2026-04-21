# 🎓 IOCS – Industry-Oriented Curriculum System

A full-stack MERN web application that bridges the gap between academic learning and industry requirements for colleges.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Bootstrap 5, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT (JSON Web Tokens) |
| File Upload | Multer |

---

## 📁 Project Structure

```
iocs/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Assignment.js
│   │   ├── Submission.js
│   │   ├── Project.js
│   │   └── IndustryFeedback.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── courses.js
│   │   ├── assignments.js
│   │   ├── submissions.js
│   │   ├── projects.js
│   │   ├── feedback.js
│   │   ├── curriculum.js
│   │   └── progress.js
│   ├── middleware/
│   │   └── auth.js           # JWT + Role-based auth
│   ├── seed.js               # Demo data seeder
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   ├── Sidebar.js
        │   └── Layout.js
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── AdminDashboard.js
        │   ├── FacultyDashboard.js
        │   ├── StudentDashboard.js
        │   ├── HRDashboard.js
        │   ├── Courses.js
        │   ├── Assignments.js
        │   ├── Projects.js
        │   ├── Curriculum.js
        │   ├── IndustryFeedback.js
        │   ├── StudentProgress.js
        │   └── UserManagement.js
        ├── App.js
        ├── index.js
        └── index.css
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm

### 1. Clone & Install Backend

```bash
cd backend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/iocs
JWT_SECRET=your_secret_key_here
```

### 3. Seed Demo Data

```bash
cd backend
node seed.js
```

### 4. Start Backend

```bash
cd backend
npm start          # or: npm run dev (with nodemon)
```

### 5. Install & Start Frontend

```bash
cd frontend
npm install
npm start
```

### 6. Access the App

Open: **http://localhost:3000**

---

## 👥 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@iocs.edu | admin123 |
| **Faculty** | faculty@iocs.edu | faculty123 |
| **Student** | student@iocs.edu | student123 |
| **HR/Industry** | hr@techcorp.com | hr123456 |

---

## 🗺️ Role-Based Features

### 🔴 Admin
- Full system management
- Create/edit/delete courses and assign faculty
- Manage all user accounts (create, edit, delete)
- Upload and update curriculum/syllabus
- View all industry feedback and respond
- Monitor student progress across all courses
- Dashboard with system-wide statistics

### 🔵 Faculty
- View assigned courses
- Upload study materials to courses
- Create assignments with deadlines
- Evaluate student submissions (marks + feedback)
- Evaluate student projects
- Track student progress
- Dashboard with pending evaluations

### 🟢 Student
- Register and login
- Browse and enroll in courses
- View study materials
- Submit assignments (text + file upload)
- Submit projects (with GitHub link + file)
- View marks and feedback
- Track personal learning progress with grade charts

### 🟡 HR / Industry Reviewer
- Browse all courses and curriculum
- Submit detailed feedback with:
  - Suggestions for improvement
  - Required industry skills (tags)
  - Industry trend analysis
  - Course rating (1-5 stars)
- Track status of their feedback (pending → reviewed → implemented)
- View admin responses to their feedback

---

## 🔌 REST API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login & get JWT |
| GET | /api/auth/me | Get current user |

### Users (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users | Get all users |
| POST | /api/users | Create user |
| PUT | /api/users/:id | Update user |
| DELETE | /api/users/:id | Delete user |

### Courses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/courses | Get all courses |
| POST | /api/courses | Create course (Admin) |
| PUT | /api/courses/:id | Update course (Admin) |
| DELETE | /api/courses/:id | Delete course (Admin) |
| POST | /api/courses/:id/enroll | Enroll student |
| POST | /api/courses/:id/materials | Upload study material |

### Assignments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/assignments | Get assignments |
| POST | /api/assignments | Create assignment (Faculty) |
| PUT | /api/assignments/:id | Update assignment |
| DELETE | /api/assignments/:id | Delete assignment |

### Submissions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/submissions | Get submissions |
| POST | /api/submissions | Submit assignment (Student) |
| PUT | /api/submissions/:id/evaluate | Evaluate (Faculty) |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | Get projects |
| POST | /api/projects | Submit project (Student) |
| PUT | /api/projects/:id/evaluate | Evaluate (Faculty) |

### Industry Feedback
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/feedback | Get all feedback |
| POST | /api/feedback | Submit feedback (HR) |
| PUT | /api/feedback/:id | Update status (Admin) |

### Curriculum
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/curriculum/overview | Get all curriculum |
| POST | /api/curriculum/:id/syllabus | Upload syllabus (Admin) |

### Progress
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/progress/student/:id | Get student progress |
| GET | /api/progress/overview | Get system overview |

---

## 🗃️ MongoDB Collections

```
Users        → name, email, password(hashed), role, department, enrolledCourses
Courses      → courseName, courseCode, description, facultyId, syllabus, skillsTaught, enrolledStudents
Assignments  → title, description, courseId, facultyId, deadline, maxMarks
Submissions  → studentId, assignmentId, fileUrl, content, marks, feedback, status
Projects     → projectTitle, studentId, courseId, description, fileUrl, githubUrl, evaluation
IndustryFeedback → hrId, courseId, suggestion, requiredSkills, industryTrends, rating, status, adminResponse
```

---

## 🔒 Security

- Passwords hashed with bcryptjs (salt rounds: 12)
- JWT tokens with 7-day expiry
- Role-based route protection via middleware
- Admin registration blocked via self-registration
- File upload with Multer (organized by type)

---

## 🌟 Key Features

- **Clean sidebar navigation** with role-specific menu items
- **Real-time stats** on all dashboards
- **File upload** for assignments, projects, and syllabus
- **Grade calculation** with A/B/C/D/F grading system
- **Progress bars** for visual performance tracking
- **Industry alignment** flags on courses
- **Skills tagging** on courses and feedback
- **Demo account buttons** on login page for easy testing
