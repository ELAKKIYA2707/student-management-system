# Student Management System

A full-stack web application designed to simplify student information management and academic administration. The system provides an organized platform for administrators to manage students, departments, courses, attendance, examinations, and academic reports.

## Features

- **Admin Authentication:** Secure administrator registration and login using JWT authentication.
- **Dashboard:** View student statistics, recent student records, and academic summaries.
- **Student Management:** Add, view, update, delete, and search student records.
- **Department Management:** Manage academic departments.
- **Course Management:** Create and manage courses.
- **Attendance Management:** Record, update, and track student attendance.
- **Examination Management:** Manage examinations, marks, grades, and pass/fail results.
- **Reports:** View academic information and export reports to CSV.
- **Profile Management:** Update administrator profile and password.
- **Data Isolation:** Ensure administrators access only their own records.


## Application Screenshots

### Landing Page
![Landing Page](screenshots/landing-page.png)

### Admin Login
![Login](screenshots/login.png)

### Admin Dashboard
![Dashboard](screenshots/dashboard.png)

### Student Management
![Students](screenshots/students.png)

### Department Management
![Departments](screenshots/departments.png)

### Course Management
![Courses](screenshots/courses.png)

### Attendance Management
![Attendance](screenshots/attendance.png)

### Examinations
![Examinations](screenshots/examinations.png)

### Marks Management
![Marks](screenshots/marks.png)

### Reports
![Reports](screenshots/reports.png)

### Admin Profile
![Profile](screenshots/profile.png)

### Settings
![Settings](screenshots/settings.png)


## 🚀 Live Demo

[Click here to view the Student Management System](https://student-management-system-opal-three.vercel.app/)

## Technology Stack

### Frontend
- React.js
- Vite
- HTML5
- CSS3
- JavaScript

### Backend
- Java
- Spring Boot
- Spring Security
- JWT Authentication
- Maven

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- MySQL

## Project Structure

```text
student-management-system/
│
├── backend/
│   └── src/
│       └── main/
│           ├── java/
│           └── resources/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── assets/
│
├── public/
├── index.html
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Java JDK
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ELAKKIYA2707/student-management-system.git
cd student-management-system
```

### 2. Database Setup

1. Start your MySQL server.
2. Create a database named `student_management_db`.
3. Configure your database credentials in the backend environment configuration.

### 3. Backend Setup

Open a terminal:

```bash
cd backend
```

Configure the required environment variables in your local `.env` file:

```env
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_secure_jwt_secret
ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password
```

Run the Spring Boot backend:

**Windows PowerShell:**

```powershell
.\mvnw.cmd spring-boot:run
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Security

- JWT-based authentication.
- Password and authentication security through the backend.
- Environment variables for sensitive configuration.
- Database access isolation between administrators.
- Sensitive configuration files are excluded from Git.

**Important:** Never upload your actual `.env` file, database passwords, JWT secrets, or private credentials to GitHub.

## Future Enhancements

- Cloud deployment.
- Additional analytics and visual reports.
- Enhanced mobile experience.
- More academic management features.

## Author

**Elakkiya Arul**

GitHub: [ELAKKIYA2707](https://github.com/ELAKKIYA2707)



⭐ If you find this project useful, consider giving the repository a star.
