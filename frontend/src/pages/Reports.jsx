
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Users,
  CalendarCheck,
  GraduationCap,
  Download,
  Search,
  RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { getAllStudents } from "../services/studentService";
import { getAllAttendance } from "../services/attendanceService";
import { getAllExams } from "../services/examService";
import { getAllMarks } from "../services/markService";

import "./Reports.css";

function Reports() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [exams, setExams] = useState([]);
  const [marks, setMarks] = useState([]);

  const [activeTab, setActiveTab] = useState("students");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [studentData, attendanceData, examData, markData] =
        await Promise.all([
          getAllStudents(),
          getAllAttendance(),
          getAllExams(),
          getAllMarks()
        ]);

      setStudents(studentData);
      setAttendance(attendanceData);
      setExams(examData);
      setMarks(markData);
    } catch (err) {
      console.error("Reports loading error:", err);
      setError("Unable to load reports. Please check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const presentCount = attendance.filter(
    (item) => item.status?.toLowerCase() === "present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status?.toLowerCase() === "absent"
  ).length;

  const lateCount = attendance.filter(
    (item) => item.status?.toLowerCase() === "late"
  ).length;

  const attendanceRate =
    attendance.length > 0
      ? ((presentCount / attendance.length) * 100).toFixed(1)
      : "0.0";

  const averagePercentage = useMemo(() => {
    if (marks.length === 0) return "0.0";

    const total = marks.reduce((sum, mark) => {
      const exam = exams.find(
        (item) => Number(item.id) === Number(mark.examId)
      );

      if (!exam || !exam.totalMarks) return sum;

      return sum + (Number(mark.marksObtained) / Number(exam.totalMarks)) * 100;
    }, 0);

    const validMarks = marks.filter((mark) =>
      exams.some((exam) => Number(exam.id) === Number(mark.examId))
    );

    return validMarks.length
      ? (total / validMarks.length).toFixed(1)
      : "0.0";
  }, [marks, exams]);

  const getStudentName = (studentId) => {
    const student = students.find(
      (item) => Number(item.id) === Number(studentId)
    );

    return student
      ? `${student.firstName} ${student.lastName || ""}`.trim()
      : `Student #${studentId}`;
  };

  const getExamName = (examId) => {
    const exam = exams.find(
      (item) => Number(item.id) === Number(examId)
    );

    return exam?.examName || `Exam #${examId}`;
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    if (percentage >= 40) return "E";
    return "F";
  };

  const filteredStudents = students.filter((student) => {
    const name = `${student.firstName || ""} ${student.lastName || ""}`;
    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      student.studentCode?.toLowerCase().includes(search.toLowerCase()) ||
      student.email?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const filteredAttendance = attendance.filter((item) =>
    getStudentName(item.studentId).toLowerCase().includes(search.toLowerCase())
  );

  const filteredMarks = marks.filter((item) =>
    (
      getStudentName(item.studentId) +
      getExamName(item.examId)
    ).toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = (filename, headers, rows) => {
    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportStudents = () => {
    exportCSV(
      "student-report.csv",
      ["Student Code", "First Name", "Last Name", "Email", "Phone", "Department", "Course", "Status"],
      filteredStudents.map((s) => [
        s.studentCode, s.firstName, s.lastName, s.email,
        s.phone, s.department, s.course, s.status
      ])
    );
  };

  const exportAttendance = () => {
    exportCSV(
      "attendance-report.csv",
      ["Student", "Date", "Status", "Remarks"],
      filteredAttendance.map((a) => [
        getStudentName(a.studentId),
        a.attendanceDate,
        a.status,
        a.remarks
      ])
    );
  };

  const exportMarks = () => {
    exportCSV(
      "academic-report.csv",
      ["Student", "Exam", "Marks Obtained", "Total Marks", "Percentage", "Grade"],
      filteredMarks.map((m) => {
        const exam = exams.find(
          (e) => Number(e.id) === Number(m.examId)
        );

        const total = Number(exam?.totalMarks || 0);
        const percentage = total
          ? (Number(m.marksObtained) / total) * 100
          : 0;

        return [
          getStudentName(m.studentId),
          getExamName(m.examId),
          m.marksObtained,
          total,
          `${percentage.toFixed(1)}%`,
          getGrade(percentage)
        ];
      })
    );
  };

  const handleExport = () => {
    if (activeTab === "students") exportStudents();
    if (activeTab === "attendance") exportAttendance();
    if (activeTab === "marks") exportMarks();
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="reports-page">
          <div className="reports-heading">
            <div>
              <h1>Reports & Analytics</h1>
              <p>View, analyze and export your institution's records.</p>
            </div>

            <button className="report-refresh-btn" onClick={loadReports}>
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          <div className="report-stats">
            <div className="report-stat-card">
              <div className="report-icon blue">
                <Users size={22} />
              </div>
              <div>
                <p>Total Students</p>
                <h2>{students.length}</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-icon green">
                <CalendarCheck size={22} />
              </div>
              <div>
                <p>Attendance Rate</p>
                <h2>{attendanceRate}%</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-icon purple">
                <GraduationCap size={22} />
              </div>
              <div>
                <p>Total Exams</p>
                <h2>{exams.length}</h2>
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-icon orange">
                <FileText size={22} />
              </div>
              <div>
                <p>Average Percentage</p>
                <h2>{averagePercentage}%</h2>
              </div>
            </div>
          </div>

          <div className="attendance-summary">
            <h3>Attendance Summary</h3>

            <div className="attendance-summary-items">
              <div>
                <span className="summary-dot present"></span>
                Present
                <strong>{presentCount}</strong>
              </div>

              <div>
                <span className="summary-dot absent"></span>
                Absent
                <strong>{absentCount}</strong>
              </div>

              <div>
                <span className="summary-dot late"></span>
                Late
                <strong>{lateCount}</strong>
              </div>
            </div>
          </div>

          <div className="reports-table-card">
            <div className="reports-toolbar">
              <div className="report-tabs">
                <button
                  className={activeTab === "students" ? "active" : ""}
                  onClick={() => {
                    setActiveTab("students");
                    setSearch("");
                  }}
                >
                  Students
                </button>

                <button
                  className={activeTab === "attendance" ? "active" : ""}
                  onClick={() => {
                    setActiveTab("attendance");
                    setSearch("");
                  }}
                >
                  Attendance
                </button>

                <button
                  className={activeTab === "marks" ? "active" : ""}
                  onClick={() => {
                    setActiveTab("marks");
                    setSearch("");
                  }}
                >
                  Academic Results
                </button>
              </div>

              <div className="report-actions">
                <div className="report-search">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="Search records..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <button className="report-export-btn" onClick={handleExport}>
                  <Download size={17} />
                  Export CSV
                </button>
              </div>
            </div>

            {error && <p className="report-error">{error}</p>}

            {loading ? (
              <div className="report-message">Loading reports...</div>
            ) : (
              <div className="report-table-wrapper">
                {activeTab === "students" && (
                  <table>
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Course</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr key={student.id}>
                          <td>{student.studentCode}</td>
                          <td>
                            {student.firstName} {student.lastName}
                          </td>
                          <td>{student.email}</td>
                          <td>{student.department}</td>
                          <td>{student.course}</td>
                          <td>
                            <span className={`report-status ${student.status?.toLowerCase()}`}>
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "attendance" && (
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Attendance Date</th>
                        <th>Status</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendance.map((item) => (
                        <tr key={item.id}>
                          <td>{getStudentName(item.studentId)}</td>
                          <td>{item.attendanceDate}</td>
                          <td>
                            <span className={`report-status ${item.status?.toLowerCase()}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>{item.remarks || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeTab === "marks" && (
                  <table>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Exam</th>
                        <th>Marks</th>
                        <th>Percentage</th>
                        <th>Grade</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMarks.map((item) => {
                        const exam = exams.find(
                          (e) => Number(e.id) === Number(item.examId)
                        );

                        const total = Number(exam?.totalMarks || 0);
                        const percentage = total
                          ? (Number(item.marksObtained) / total) * 100
                          : 0;

                        const passed =
                          item.marksObtained >= Number(exam?.passingMarks || 0);

                        return (
                          <tr key={item.id}>
                            <td>{getStudentName(item.studentId)}</td>
                            <td>{getExamName(item.examId)}</td>
                            <td>{item.marksObtained} / {total}</td>
                            <td>{percentage.toFixed(1)}%</td>
                            <td>
                              <strong>{getGrade(percentage)}</strong>
                            </td>
                            <td>
                              <span className={`report-status ${passed ? "present" : "absent"}`}>
                                {passed ? "Pass" : "Fail"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {(
                  activeTab === "students" ? filteredStudents.length :
                  activeTab === "attendance" ? filteredAttendance.length :
                  filteredMarks.length
                ) === 0 && (
                  <div className="report-message">
                    No records found.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Reports;
