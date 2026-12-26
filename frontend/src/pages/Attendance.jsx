
import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Search,
  Trash2,
  RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
  getAllAttendance,
  markAttendance,
  updateAttendance,
  deleteAttendance
} from "../services/attendanceService";

import { getAllStudents } from "../services/studentService";

import "./Attendance.css";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    studentId: "",
    attendanceDate: today,
    status: "Present",
    remarks: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [attendanceData, studentData] = await Promise.all([
        getAllAttendance(),
        getAllStudents()
      ]);

      setAttendance(attendanceData);
      setStudents(studentData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load attendance. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm({
      studentId: "",
      attendanceDate: today,
      status: "Present",
      remarks: ""
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        studentId: Number(form.studentId),
        attendanceDate: form.attendanceDate,
        status: form.status,
        remarks: form.remarks
      };

      if (editingId) {
        await updateAttendance(editingId, data);
      } else {
        await markAttendance(data);
      }

      resetForm();
      await loadData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to save attendance. Check the details and try again."
      );
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setForm({
      studentId: String(record.studentId),
      attendanceDate: record.attendanceDate,
      status: record.status,
      remarks: record.remarks || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      await deleteAttendance(id);
      await loadData();
    } catch {
      alert("Unable to delete attendance record.");
    }
  };

  const getStudentName = (studentId) => {
    const student = students.find(
      (item) => Number(item.id) === Number(studentId)
    );

    return student
      ? `${student.firstName} ${student.lastName}`
      : `Student #${studentId}`;
  };

  const filteredAttendance = attendance.filter((record) => {
    const studentName = getStudentName(record.studentId).toLowerCase();

    const matchesSearch =
      studentName.includes(search.toLowerCase()) ||
      String(record.studentId).includes(search);

    const matchesDate =
      !filterDate || record.attendanceDate === filterDate;

    return matchesSearch && matchesDate;
  });

  const presentCount = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const lateCount = attendance.filter(
    (item) => item.status === "Late"
  ).length;

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header title="Attendance Management" />

        <div className="attendance-page">

          <div className="attendance-heading">
            <div>
              <h2>Attendance Overview</h2>
              <p>Track and manage daily student attendance.</p>
            </div>

            <button
              className="attendance-primary-btn"
              onClick={() => {
                setEditingId(null);
                setForm({
                  studentId: "",
                  attendanceDate: today,
                  status: "Present",
                  remarks: ""
                });
                setShowForm(true);
              }}
            >
              <Plus size={18} />
              Mark Attendance
            </button>
          </div>

          <div className="attendance-stats">

            <div className="attendance-stat-card">
              <div className="attendance-stat-icon blue">
                <Users size={22} />
              </div>
              <div>
                <span>Total Records</span>
                <h3>{attendance.length}</h3>
              </div>
            </div>

            <div className="attendance-stat-card">
              <div className="attendance-stat-icon green">
                <CheckCircle size={22} />
              </div>
              <div>
                <span>Present</span>
                <h3>{presentCount}</h3>
              </div>
            </div>

            <div className="attendance-stat-card">
              <div className="attendance-stat-icon red">
                <XCircle size={22} />
              </div>
              <div>
                <span>Absent</span>
                <h3>{absentCount}</h3>
              </div>
            </div>

            <div className="attendance-stat-card">
              <div className="attendance-stat-icon orange">
                <Clock size={22} />
              </div>
              <div>
                <span>Late</span>
                <h3>{lateCount}</h3>
              </div>
            </div>

          </div>

          <div className="attendance-table-card">

            <div className="attendance-toolbar">
              <div>
                <h3>Attendance Records</h3>
                <p>View, search and manage student records.</p>
              </div>

              <button
                className="attendance-refresh-btn"
                onClick={loadData}
                title="Refresh records"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="attendance-filters">
              <div className="attendance-search">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search student name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="attendance-date-filter">
                <CalendarCheck size={18} />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="attendance-message">
                Loading attendance records...
              </div>
            ) : error ? (
              <div className="attendance-error">{error}</div>
            ) : (
              <div className="attendance-table-wrapper">
                <table className="attendance-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Student ID</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Remarks</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAttendance.length > 0 ? (
                      filteredAttendance.map((record) => (
                        <tr key={record.id}>
                          <td>
                            <strong>
                              {getStudentName(record.studentId)}
                            </strong>
                          </td>

                          <td>#{record.studentId}</td>

                          <td>
                            {record.attendanceDate}
                          </td>

                          <td>
                            <span
                              className={`attendance-status ${getStatusClass(
                                record.status
                              )}`}
                            >
                              {record.status}
                            </span>
                          </td>

                          <td>{record.remarks || "—"}</td>

                          <td>
                            <div className="attendance-actions">
                              <button
                                className="attendance-edit-btn"
                                onClick={() => handleEdit(record)}
                              >
                                Edit
                              </button>

                              <button
                                className="attendance-delete-btn"
                                onClick={() => handleDelete(record.id)}
                                title="Delete"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="attendance-empty">
                          No attendance records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

          </div>

          {showForm && (
            <div
              className="attendance-modal-overlay"
              onClick={resetForm}
            >
              <div
                className="attendance-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="attendance-modal-header">
                  <div>
                    <h3>
                      {editingId ? "Edit Attendance" : "Mark Attendance"}
                    </h3>
                    <p>Enter the student's attendance details.</p>
                  </div>

                  <button onClick={resetForm}>×</button>
                </div>

                <form onSubmit={handleSubmit}>

                  <label>Student</label>
                  <select
                    value={form.studentId}
                    onChange={(e) =>
                      setForm({ ...form, studentId: e.target.value })
                    }
                    required
                  >
                    <option value="">Select student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.studentCode})
                      </option>
                    ))}
                  </select>

                  <label>Attendance Date</label>
                  <input
                    type="date"
                    value={form.attendanceDate}
                    onChange={(e) =>
                      setForm({ ...form, attendanceDate: e.target.value })
                    }
                    required
                  />

                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    required
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                  </select>

                  <label>Remarks</label>
                  <textarea
                    value={form.remarks}
                    onChange={(e) =>
                      setForm({ ...form, remarks: e.target.value })
                    }
                    placeholder="Enter remarks (optional)"
                    rows="3"
                  />

                  <div className="attendance-modal-actions">
                    <button
                      type="button"
                      className="attendance-cancel-btn"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="attendance-primary-btn"
                    >
                      {editingId ? "Update Attendance" : "Save Attendance"}
                    </button>
                  </div>

                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default Attendance;
