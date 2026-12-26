
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Users,
  RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent
} from "../services/studentService";

import "./Students.css";

const emptyForm = {
  studentCode: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  department: "",
  course: "",
  admissionDate: "",
  address: "",
  status: "Active"
};

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Student loading error:", err);
      setError("Unable to load students. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) => {
    const keyword = search.toLowerCase();

    const matchesSearch = [
      student.studentCode,
      student.firstName,
      student.lastName,
      student.email,
      student.department,
      student.course
    ].some((value) =>
      String(value || "").toLowerCase().includes(keyword)
    );

    const matchesStatus =
      statusFilter === "All" ||
      (student.status || "").toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const openAddForm = () => {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (student) => {
    setEditingId(student.id);

    setFormData({
      studentCode: student.studentCode || "",
      firstName: student.firstName || "",
      lastName: student.lastName || "",
      email: student.email || "",
      phone: student.phone || "",
      gender: student.gender || "",
      dateOfBirth: student.dateOfBirth || "",
      department: student.department || "",
      course: student.course || "",
      admissionDate: student.admissionDate || "",
      address: student.address || "",
      status: student.status || "Active"
    });

    setMessage("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      if (editingId !== null) {
        await updateStudent(editingId, formData);
        setMessage("Student updated successfully.");
      } else {
        await addStudent(formData);
        setMessage("Student added successfully.");
      }

      await fetchStudents();
      setShowForm(false);
      setFormData({ ...emptyForm });
      setEditingId(null);
    } catch (err) {
      console.error("Save student error:", err);

      const responseMessage = err.response?.data?.message;
      setMessage(
        responseMessage || "Unable to save student. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.firstName} ${student.lastName}?`
    );

    if (!confirmed) return;

    try {
      await deleteStudent(student.id);
      setMessage("Student deleted successfully.");
      await fetchStudents();
    } catch (err) {
      console.error("Delete student error:", err);
      setError("Unable to delete student.");
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="students-content">

          <div className="students-heading">
            <div>
              <h1>Students Management</h1>
              <p>Manage student information and academic records.</p>
            </div>

            <button className="add-student-button" onClick={openAddForm}>
              <Plus size={18} />
              Add Student
            </button>
          </div>

          <div className="student-summary">
            <div className="student-summary-icon">
              <Users size={25} />
            </div>

            <div>
              <p>Total Students</p>
              <h2>{students.length}</h2>
            </div>

            <button
              className="refresh-button"
              onClick={fetchStudents}
              title="Refresh student records"
            >
              <RefreshCw size={18} />
              Refresh
            </button>
          </div>

          {message && (
            <div className="students-message">
              {message}
            </div>
          )}

          {error && (
            <div className="students-error">
              {error}
            </div>
          )}

          <section className="students-panel">

            <div className="students-toolbar">
              <div className="students-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search by name, ID, email or department..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="status-filter"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div className="students-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="empty-table">
                        Loading student records...
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-table">
                        No student records found.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td className="student-code">
                          {student.studentCode}
                        </td>

                        <td className="student-full-name">
                          {student.firstName} {student.lastName}
                        </td>

                        <td>{student.email}</td>
                        <td>{student.phone || "-"}</td>
                        <td>{student.department || "-"}</td>
                        <td>{student.course || "-"}</td>

                        <td>
                          <span
                            className={`student-status ${(student.status || "Active").toLowerCase()}`}
                          >
                            {student.status || "Active"}
                          </span>
                        </td>

                        <td>
                          <div className="student-actions">
                            <button
                              className="edit-student"
                              title="Edit student"
                              onClick={() => openEditForm(student)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="delete-student"
                              title="Delete student"
                              onClick={() => handleDelete(student)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="students-footer">
              Showing {filteredStudents.length} of {students.length} students
            </div>

          </section>
        </div>
      </main>

      {showForm && (
        <div className="student-modal-overlay">
          <div className="student-modal">

            <div className="student-modal-heading">
              <div>
                <h2>{editingId !== null ? "Edit Student" : "Add New Student"}</h2>
                <p>Enter the student's information below.</p>
              </div>

              <button
                className="close-modal"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="student-form-grid">

                <div className="student-form-group">
                  <label>Student Code *</label>
                  <input
                    name="studentCode"
                    value={formData.studentCode}
                    onChange={handleChange}
                    placeholder="STU002"
                    required
                  />
                </div>

                <div className="student-form-group">
                  <label>First Name *</label>
                  <input
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    required
                  />
                </div>

                <div className="student-form-group">
                  <label>Last Name *</label>
                  <input
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    required
                  />
                </div>

                <div className="student-form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@example.com"
                    required
                  />
                </div>

                <div className="student-form-group">
                  <label>Phone</label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone number"
                  />
                </div>

                <div className="student-form-group">
                  <label>Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="student-form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>

                <div className="student-form-group">
                  <label>Admission Date</label>
                  <input
                    type="date"
                    name="admissionDate"
                    value={formData.admissionDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="student-form-group">
                  <label>Department</label>
                  <input
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Computer Science"
                  />
                </div>

                <div className="student-form-group">
                  <label>Course</label>
                  <input
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    placeholder="B.Tech"
                  />
                </div>

                <div className="student-form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                <div className="student-form-group full-width">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter address"
                    rows="3"
                  />
                </div>

              </div>

              <div className="student-form-actions">
                <button
                  type="button"
                  className="cancel-student-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-student-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Student"
                      : "Save Student"}
                </button>
              </div>

              {message && (
                <p className="student-form-error">{message}</p>
              )}
            </form>

          </div>
        </div>
      )}
    </div>
  );
}

export default Students;
