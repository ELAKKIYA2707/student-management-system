
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, BookOpen } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
  getAllCourses,
  addCourse,
  updateCourse,
  deleteCourse
} from "../services/courseService";
import "./Courses.css";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const emptyForm = {
    courseCode: "",
    courseName: "",
    department: "",
    duration: 4,
    status: "Active"
  };

  const [form, setForm] = useState(emptyForm);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllCourses();
      setCourses(data);
    } catch {
      setError("Unable to load courses. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  };

  const openEdit = (course) => {
    setEditingId(course.id);
    setForm({
      courseCode: course.courseCode || "",
      courseName: course.courseName || "",
      department: course.department || "",
      duration: course.duration || 4,
      status: course.status || "Active"
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...form,
      duration: Number(form.duration)
    };

    try {
      if (editingId) {
        await updateCourse(editingId, data);
      } else {
        await addCourse(data);
      }

      setShowForm(false);
      await fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save course.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;

    try {
      await deleteCourse(id);
      await fetchCourses();
    } catch {
      alert("Unable to delete course.");
    }
  };

  const filteredCourses = courses.filter((course) =>
    `${course.courseCode} ${course.courseName} ${course.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="course-page">
          <div className="course-heading">
            <div>
              <h1>Courses</h1>
              <p>Manage academic courses and programs.</p>
            </div>

            <button className="course-add-btn" onClick={openAdd}>
              <Plus size={18} /> Add Course
            </button>
          </div>

          <div className="course-summary">
            <div className="course-summary-icon">
              <BookOpen size={25} />
            </div>
            <div>
              <p>Total Courses</p>
              <h2>{courses.length}</h2>
            </div>
          </div>

          <div className="course-table-card">
            <div className="course-toolbar">
              <h3>Course List</h3>
              <div className="course-search">
                <Search size={17} />
                <input
                  placeholder="Search courses..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <p className="course-message">Loading courses...</p>
            ) : error ? (
              <p className="course-error">{error}</p>
            ) : filteredCourses.length === 0 ? (
              <p className="course-message">No courses found. Add your first course.</p>
            ) : (
              <div className="course-table-wrapper">
                <table className="course-table">
                  <thead>
                    <tr>
                      <th>Course Code</th>
                      <th>Course Name</th>
                      <th>Department</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCourses.map((course) => (
                      <tr key={course.id}>
                        <td><strong>{course.courseCode}</strong></td>
                        <td>{course.courseName}</td>
                        <td>{course.department || "—"}</td>
                        <td>{course.duration} years</td>
                        <td>
                          <span className={`course-status ${course.status?.toLowerCase()}`}>
                            {course.status}
                          </span>
                        </td>
                        <td>
                          <div className="course-actions">
                            <button onClick={() => openEdit(course)} title="Edit">
                              <Pencil size={17} />
                            </button>
                            <button onClick={() => handleDelete(course.id)} title="Delete">
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {showForm && (
        <div className="course-modal-overlay">
          <div className="course-modal">
            <div className="course-modal-heading">
              <h2>{editingId ? "Edit Course" : "Add Course"}</h2>
              <button onClick={() => setShowForm(false)}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Course Code *</label>
              <input
                name="courseCode"
                value={form.courseCode}
                onChange={handleChange}
                placeholder="e.g. CSE001"
                required
              />

              <label>Course Name *</label>
              <input
                name="courseName"
                value={form.courseName}
                onChange={handleChange}
                placeholder="e.g. B.Tech Computer Science"
                required
              />

              <label>Department</label>
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
              />

              <label>Duration (Years)</label>
              <input
                type="number"
                name="duration"
                min="1"
                max="10"
                value={form.duration}
                onChange={handleChange}
                required
              />

              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="course-modal-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit">
                  {editingId ? "Update Course" : "Save Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Courses;
