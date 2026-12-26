
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ArrowUpRight,
  Download
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import StatCard from "../components/StatCard";

import { getAllStudents } from "../services/studentService";
import { getAllDepartments } from "../services/departmentService";
import { getAllCourses } from "../services/courseService";
import { getAllAttendance } from "../services/attendanceService";

const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

// Normalize admission dates without accidentally shifting calendar dates.
function parseAdmissionDate(value) {
  if (!value) return null;

  // Handles date arrays such as [2026, 12, 25].
  if (Array.isArray(value) && value.length >= 3) {
    const year = Number(value[0]);
    const month = Number(value[1]);
    const day = Number(value[2]);

    if (isValidDateParts(year, month, day)) {
      return { year, month, day };
    }

    return null;
  }

  // Handles JavaScript Date objects.
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;

    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate()
    };
  }

  // Handles timestamp values.
  if (typeof value === "number") {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return null;

    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate()
    };
  }

  if (typeof value !== "string") return null;

  const dateString = value.trim();

  if (!dateString) return null;

  // Handles YYYY-MM-DD and ISO date-time formats.
  const isoMatch = dateString.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})/
  );

  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);

    return isValidDateParts(year, month, day)
      ? { year, month, day }
      : null;
  }

  // Handles DD-MM-YYYY and DD/MM/YYYY.
  const indianMatch = dateString.match(
    /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/
  );

  if (indianMatch) {
    const day = Number(indianMatch[1]);
    const month = Number(indianMatch[2]);
    const year = Number(indianMatch[3]);

    return isValidDateParts(year, month, day)
      ? { year, month, day }
      : null;
  }

  return null;
}

function isValidDateParts(year, month, day) {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1000 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const currentYear = new Date().getFullYear();

  const [selectedYear, setSelectedYear] = useState(
    String(currentYear)
  );

  // Fetch dashboard information.
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          getAllStudents(),
          getAllDepartments(),
          getAllCourses(),
          getAllAttendance()
        ]);

        const [
          studentResult,
          departmentResult,
          courseResult,
          attendanceResult
        ] = results;

        const failedRequests = results.some(
          result => result.status === "rejected"
        );

        setStudents(
          studentResult.status === "fulfilled" &&
          Array.isArray(studentResult.value)
            ? studentResult.value
            : []
        );

        setDepartments(
          departmentResult.status === "fulfilled" &&
          Array.isArray(departmentResult.value)
            ? departmentResult.value
            : []
        );

        setCourses(
          courseResult.status === "fulfilled" &&
          Array.isArray(courseResult.value)
            ? courseResult.value
            : []
        );

        setAttendance(
          attendanceResult.status === "fulfilled" &&
          Array.isArray(attendanceResult.value)
            ? attendanceResult.value
            : []
        );

        if (failedRequests) {
          setError(
            "Some dashboard information could not be loaded. Please check the backend."
          );
        }

      } catch (err) {
        console.error("Dashboard data error:", err);

        setError(
          "Unable to load dashboard data. Please check your backend."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Student statistics.
  const activeStudents = students.filter(
    student => student.status?.toLowerCase() === "active"
  ).length;

  const inactiveStudents = students.filter(
    student => student.status?.toLowerCase() === "inactive"
  ).length;

  const graduatedStudents = students.filter(
    student => student.status?.toLowerCase() === "graduated"
  ).length;

  // Course statistics.
  const activeCourses = courses.filter(
    course => course.status?.toLowerCase() === "active"
  ).length;

  // Attendance statistics.
  const presentRecords = attendance.filter(
    record => record.status?.trim().toLowerCase() === "present"
  ).length;

  const attendanceRate = attendance.length > 0
    ? ((presentRecords / attendance.length) * 100).toFixed(1)
    : "0.0";

  // Parse admission dates once for reliable chart calculations.
  const studentsWithAdmissionDates = useMemo(() => {
    return students.map(student => ({
      ...student,
      parsedAdmissionDate: parseAdmissionDate(
        student.admissionDate
      )
    }));
  }, [students]);

  // Admissions for selected year.
  const yearAdmissions = useMemo(() => {
    const year = Number(selectedYear);

    return studentsWithAdmissionDates.filter(
      student =>
        student.parsedAdmissionDate?.year === year
    );
  }, [studentsWithAdmissionDates, selectedYear]);

  // Monthly enrollment chart.
  const enrollmentData = useMemo(() => {
    const monthlyCounts = Array(12).fill(0);

    yearAdmissions.forEach(student => {
      const month = student.parsedAdmissionDate.month;

      if (month >= 1 && month <= 12) {
        monthlyCounts[month - 1]++;
      }
    });

    return monthNames.map((month, index) => ({
      month,
      students: monthlyCounts[index]
    }));
  }, [yearAdmissions]);

  // Recent students sorted by admission date.
  const recentStudents = useMemo(() => {
    return [...students].sort((a, b) => {
      const dateA = parseAdmissionDate(a.admissionDate);
      const dateB = parseAdmissionDate(b.admissionDate);

      const valueA = dateA
        ? Date.UTC(dateA.year, dateA.month - 1, dateA.day)
        : 0;

      const valueB = dateB
        ? Date.UTC(dateB.year, dateB.month - 1, dateB.day)
        : 0;

      return valueB - valueA;
    }).slice(0, 5);
  }, [students]);

  // Export student report as CSV.
  const exportReport = () => {
    if (students.length === 0) return;

    const headers = [
      "Student ID",
      "First Name",
      "Last Name",
      "Email",
      "Phone",
      "Gender",
      "Department",
      "Course",
      "Admission Date",
      "Status"
    ];

    const rows = students.map(student => [
      student.studentCode,
      student.firstName,
      student.lastName,
      student.email,
      student.phone || "",
      student.gender || "",
      student.department || "",
      student.course || "",
      student.admissionDate || "",
      student.status || ""
    ]);

    const csvContent = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `student-management-report-${selectedYear}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-layout">

      <Sidebar />

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className={`mobile-sidebar ${menuOpen ? "show" : ""}`}>
        <Sidebar />
      </div>

      <main className="main-content">

        <Header onMenuClick={() => setMenuOpen(!menuOpen)} />

        <div className="dashboard-content">

          {/* Page Heading */}
          <div className="page-heading">

            <div>
              <h1>Dashboard</h1>

              <p>
                Welcome back! Here's what's happening in your institution.
              </p>
            </div>

            <button
              className="export-button"
              onClick={exportReport}
              disabled={loading || students.length === 0}
            >
              <Download size={17} />
              Export Report
            </button>

          </div>

          {/* Statistics Cards */}
          <section className="stats-grid">

            <StatCard
              title="Total Students"
              value={loading ? "..." : students.length}
              change="Live student records"
              icon={Users}
              color="blue"
            />

            <StatCard
              title="Departments"
              value={loading ? "..." : departments.length}
              change="Live department records"
              icon={GraduationCap}
              color="purple"
            />

            <StatCard
              title="Active Courses"
              value={loading ? "..." : activeCourses}
              change="Currently running"
              icon={BookOpen}
              color="orange"
            />

            <StatCard
              title="Attendance Rate"
              value={loading ? "..." : `${attendanceRate}%`}
              change="Based on recorded attendance"
              icon={CalendarCheck}
              color="green"
            />

          </section>

          {/* Error Message */}
          {error && (
            <p style={{
              color: "#ef4444",
              marginTop: "12px"
            }}>
              {error}
            </p>
          )}

          {/* Charts and Overview */}
          <section className="dashboard-grid">

            {/* Enrollment Chart */}
            <div className="panel enrollment-panel">

              <div className="panel-heading">

                <div>
                  <h2>Student Enrollment</h2>

                  <p>
                    Monthly admissions based on student records
                  </p>
                </div>

                <select
                  value={selectedYear}
                  onChange={e => setSelectedYear(e.target.value)}
                >
                  {Array.from(
                    { length: 5 },
                    (_, index) => currentYear - index
                  ).map(year => (
                    <option key={year} value={String(year)}>
                      {year}
                    </option>
                  ))}
                </select>

              </div>

              <div className="chart-container">

                <ResponsiveContainer width="100%" height="100%">

                  <AreaChart
                    data={enrollmentData}
                    margin={{
                      top: 10,
                      right: 15,
                      left: 0,
                      bottom: 0
                    }}
                  >

                    <defs>
                      <linearGradient
                        id="enrollmentColor"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#4f46e5"
                          stopOpacity={0.25}
                        />

                        <stop
                          offset="100%"
                          stopColor="#4f46e5"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#edf0f5"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, "auto"]}
                    />

                    <Tooltip
                      formatter={(value) => [
                        value,
                        "Students Enrolled"
                      ]}
                      labelFormatter={label => `${label} ${selectedYear}`}
                    />

                    <Area
                      type="monotone"
                      dataKey="students"
                      name="Students"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      fill="url(#enrollmentColor)"
                      activeDot={{ r: 6 }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

              {!loading && yearAdmissions.length === 0 && (
                <p style={{
                  textAlign: "center",
                  color: "#888",
                  fontSize: "13px",
                  marginTop: "8px"
                }}>
                  No admissions found for {selectedYear}.
                </p>
              )}

            </div>

            {/* Quick Overview */}
            <div className="panel quick-panel">

              <h2>Quick Overview</h2>

              <div className="overview-item">
                <span>New Admissions ({selectedYear})</span>

                <strong>
                  {loading ? "..." : yearAdmissions.length}
                </strong>
              </div>

              <div className="overview-item">
                <span>Active Students</span>

                <strong>
                  {loading ? "..." : activeStudents}
                </strong>
              </div>

              <div className="overview-item">
                <span>Inactive Students</span>

                <strong>
                  {loading ? "..." : inactiveStudents}
                </strong>
              </div>

              <div className="overview-item">
                <span>Graduated Students</span>

                <strong>
                  {loading ? "..." : graduatedStudents}
                </strong>
              </div>

              <div className="overview-item">
                <span>Attendance Records</span>

                <strong>
                  {loading ? "..." : attendance.length}
                </strong>
              </div>

              <button
                className="overview-link"
                onClick={() => navigate("/reports")}
              >
                View detailed report
                <ArrowUpRight size={16} />
              </button>

            </div>

          </section>

          {/* Recent Students */}
          <section className="panel recent-panel">

            <div className="panel-heading">

              <div>
                <h2>Recent Students</h2>

                <p>Recently admitted students</p>
              </div>

              <button
                className="view-all-button"
                onClick={() => navigate("/students")}
              >
                View All
              </button>

            </div>

            <div className="table-wrapper">

              <table>

                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (

                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        Loading dashboard data...
                      </td>
                    </tr>

                  ) : error ? (

                    <tr>
                      <td
                        colSpan="5"
                        style={{
                          textAlign: "center",
                          color: "#ef4444"
                        }}
                      >
                        {error}
                      </td>
                    </tr>

                  ) : recentStudents.length === 0 ? (

                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        No students found.
                      </td>
                    </tr>

                  ) : (

                    recentStudents.map(student => (

                      <tr key={student.id}>

                        <td>{student.studentCode}</td>

                        <td className="student-name">
                          {student.firstName} {student.lastName}
                        </td>

                        <td>{student.email}</td>

                        <td>{student.course || "-"}</td>

                        <td>
                          <span
                            className={`status ${(student.status || "Active").toLowerCase()}`}
                          >
                            {student.status || "Active"}
                          </span>
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}

export default Dashboard;
