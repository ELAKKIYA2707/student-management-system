
import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  Award,
  Users,
  Plus,
  Search,
  Trash2,
  RefreshCw
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { getAllStudents } from "../services/studentService";
import {
  getAllExams,
  addExam,
  updateExam,
  deleteExam
} from "../services/examService";

import {
  getAllMarks,
  addMark,
  updateMark,
  deleteMark
} from "../services/markService";

import "./Marks.css";

function Marks() {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [marks, setMarks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("marks");

  const [showExamForm, setShowExamForm] = useState(false);
  const [showMarkForm, setShowMarkForm] = useState(false);

  const [editingExamId, setEditingExamId] = useState(null);
  const [editingMarkId, setEditingMarkId] = useState(null);

  const [examForm, setExamForm] = useState({
    examCode: "",
    examName: "",
    course: "",
    examDate: new Date().toISOString().split("T")[0],
    totalMarks: 100,
    passingMarks: 40,
    status: "Scheduled"
  });

  const [markForm, setMarkForm] = useState({
    studentId: "",
    examId: "",
    marksObtained: "",
    remarks: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [studentData, examData, markData] = await Promise.all([
        getAllStudents(),
        getAllExams(),
        getAllMarks()
      ]);

      setStudents(studentData);
      setExams(examData);
      setMarks(markData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load data. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetExamForm = () => {
    setExamForm({
      examCode: "",
      examName: "",
      course: "",
      examDate: new Date().toISOString().split("T")[0],
      totalMarks: 100,
      passingMarks: 40,
      status: "Scheduled"
    });
    setEditingExamId(null);
    setShowExamForm(false);
  };

  const resetMarkForm = () => {
    setMarkForm({
      studentId: "",
      examId: "",
      marksObtained: "",
      remarks: ""
    });
    setEditingMarkId(null);
    setShowMarkForm(false);
  };

  const handleExamSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        ...examForm,
        totalMarks: Number(examForm.totalMarks),
        passingMarks: Number(examForm.passingMarks)
      };

      if (editingExamId) {
        await updateExam(editingExamId, data);
      } else {
        await addExam(data);
      }

      resetExamForm();
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save exam.");
    }
  };

  const handleMarkSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        studentId: Number(markForm.studentId),
        examId: Number(markForm.examId),
        marksObtained: Number(markForm.marksObtained),
        remarks: markForm.remarks
      };

      if (editingMarkId) {
        await updateMark(editingMarkId, data);
      } else {
        await addMark(data);
      }

      resetMarkForm();
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save marks.");
    }
  };

  const handleEditExam = (exam) => {
    setEditingExamId(exam.id);
    setExamForm({
      examCode: exam.examCode,
      examName: exam.examName,
      course: exam.course || "",
      examDate: exam.examDate,
      totalMarks: exam.totalMarks,
      passingMarks: exam.passingMarks,
      status: exam.status
    });
    setShowExamForm(true);
  };

  const handleEditMark = (mark) => {
    setEditingMarkId(mark.id);
    setMarkForm({
      studentId: String(mark.studentId),
      examId: String(mark.examId),
      marksObtained: String(mark.marksObtained),
      remarks: mark.remarks || ""
    });
    setShowMarkForm(true);
  };

  const handleDeleteExam = async (id) => {
    if (!window.confirm("Delete this exam?")) return;

    try {
      await deleteExam(id);
      await loadData();
    } catch {
      alert("Unable to delete exam. Check whether marks are linked to it.");
    }
  };

  const handleDeleteMark = async (id) => {
    if (!window.confirm("Delete this marks record?")) return;

    try {
      await deleteMark(id);
      await loadData();
    } catch {
      alert("Unable to delete marks record.");
    }
  };

  const getStudentName = (id) => {
    const student = students.find(
      (item) => Number(item.id) === Number(id)
    );

    return student
      ? `${student.firstName} ${student.lastName}`
      : `Student #${id}`;
  };

  const getExamName = (id) => {
    const exam = exams.find(
      (item) => Number(item.id) === Number(id)
    );

    return exam?.examName || `Exam #${id}`;
  };

  const getGrade = (mark, total) => {
    const percentage = (Number(mark) / Number(total)) * 100;

    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    if (percentage >= 40) return "E";
    return "F";
  };

  const filteredMarks = marks.filter((mark) => {
    const text = `${getStudentName(mark.studentId)} ${getExamName(
      mark.examId
    )}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  const passedCount = marks.filter((mark) => {
    const exam = exams.find(
      (item) => Number(item.id) === Number(mark.examId)
    );

    return exam && Number(mark.marksObtained) >= Number(exam.passingMarks);
  }).length;

  const averagePercentage = marks.length
    ? (
        marks.reduce((total, mark) => {
          const exam = exams.find(
            (item) => Number(item.id) === Number(mark.examId)
          );

          return total + (
            exam
              ? Number(mark.marksObtained) / Number(exam.totalMarks) * 100
              : 0
          );
        }, 0) / marks.length
      ).toFixed(1)
    : "0.0";

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header title="Marks & Exams Management" />

        <div className="marks-page">

          <div className="marks-heading">
            <div>
              <h2>Academic Performance</h2>
              <p>Manage examinations and student results.</p>
            </div>

            <button
              className="marks-primary-btn"
              onClick={() => {
                if (activeTab === "marks") {
                  setEditingMarkId(null);
                  setShowMarkForm(true);
                } else {
                  setEditingExamId(null);
                  setShowExamForm(true);
                }
              }}
            >
              <Plus size={18} />
              {activeTab === "marks" ? "Add Marks" : "Create Exam"}
            </button>
          </div>

          <div className="marks-stats">
            <div className="marks-stat-card">
              <div className="marks-stat-icon blue">
                <BookOpen size={22} />
              </div>
              <div>
                <span>Total Exams</span>
                <h3>{exams.length}</h3>
              </div>
            </div>

            <div className="marks-stat-card">
              <div className="marks-stat-icon purple">
                <ClipboardList size={22} />
              </div>
              <div>
                <span>Marks Records</span>
                <h3>{marks.length}</h3>
              </div>
            </div>

            <div className="marks-stat-card">
              <div className="marks-stat-icon green">
                <Award size={22} />
              </div>
              <div>
                <span>Passed Students</span>
                <h3>{passedCount}</h3>
              </div>
            </div>

            <div className="marks-stat-card">
              <div className="marks-stat-icon orange">
                <Users size={22} />
              </div>
              <div>
                <span>Average Percentage</span>
                <h3>{averagePercentage}%</h3>
              </div>
            </div>
          </div>

          <div className="marks-content-card">

            <div className="marks-tabs">
              <button
                className={activeTab === "marks" ? "active" : ""}
                onClick={() => setActiveTab("marks")}
              >
                Student Results
              </button>

              <button
                className={activeTab === "exams" ? "active" : ""}
                onClick={() => setActiveTab("exams")}
              >
                Exam Management
              </button>
            </div>

            <div className="marks-toolbar">
              <div>
                <h3>
                  {activeTab === "marks"
                    ? "Student Marks"
                    : "Examination List"}
                </h3>
                <p>
                  {activeTab === "marks"
                    ? "Review student exam performance."
                    : "Create and manage examinations."}
                </p>
              </div>

              <button
                className="marks-refresh-btn"
                onClick={loadData}
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="marks-search">
              <Search size={18} />
              <input
                placeholder="Search student or exam..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading ? (
              <div className="marks-message">Loading records...</div>
            ) : error ? (
              <div className="marks-error">{error}</div>
            ) : activeTab === "marks" ? (
              <div className="marks-table-wrapper">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Exam</th>
                      <th>Marks</th>
                      <th>Percentage</th>
                      <th>Grade</th>
                      <th>Result</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredMarks.length ? (
                      filteredMarks.map((mark) => {
                        const exam = exams.find(
                          (item) => Number(item.id) === Number(mark.examId)
                        );

                        const total = Number(exam?.totalMarks || 0);
                        const obtained = Number(mark.marksObtained);
                        const percentage = total
                          ? (obtained / total) * 100
                          : 0;

                        const passed = exam &&
                          obtained >= Number(exam.passingMarks);

                        return (
                          <tr key={mark.id}>
                            <td>
                              <strong>{getStudentName(mark.studentId)}</strong>
                            </td>
                            <td>{getExamName(mark.examId)}</td>
                            <td>{obtained} / {total || "—"}</td>
                            <td>{percentage.toFixed(1)}%</td>
                            <td>
                              <span className="marks-grade">
                                {total ? getGrade(obtained, total) : "—"}
                              </span>
                            </td>
                            <td>
                              <span className={`marks-result ${passed ? "pass" : "fail"}`}>
                                {passed ? "Pass" : "Fail"}
                              </span>
                            </td>
                            <td>
                              <div className="marks-actions">
                                <button
                                  className="marks-edit-btn"
                                  onClick={() => handleEditMark(mark)}
                                >
                                  Edit
                                </button>
                                <button
                                  className="marks-delete-btn"
                                  onClick={() => handleDeleteMark(mark.id)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="marks-empty">
                          No marks records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="marks-table-wrapper">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Exam Code</th>
                      <th>Exam Name</th>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Total Marks</th>
                      <th>Passing Marks</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {exams.filter((exam) =>
                      `${exam.examName} ${exam.examCode}`
                        .toLowerCase()
                        .includes(search.toLowerCase())
                    ).length ? (
                      exams.filter((exam) =>
                        `${exam.examName} ${exam.examCode}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
                      ).map((exam) => (
                        <tr key={exam.id}>
                          <td>{exam.examCode}</td>
                          <td><strong>{exam.examName}</strong></td>
                          <td>{exam.course || "—"}</td>
                          <td>{exam.examDate}</td>
                          <td>{exam.totalMarks}</td>
                          <td>{exam.passingMarks}</td>
                          <td>
                            <span className="marks-exam-status">
                              {exam.status}
                            </span>
                          </td>
                          <td>
                            <div className="marks-actions">
                              <button
                                className="marks-edit-btn"
                                onClick={() => handleEditExam(exam)}
                              >
                                Edit
                              </button>
                              <button
                                className="marks-delete-btn"
                                onClick={() => handleDeleteExam(exam.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="marks-empty">
                          No exams found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

          </div>

          {showExamForm && (
            <div
              className="marks-modal-overlay"
              onClick={resetExamForm}
            >
              <div
                className="marks-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="marks-modal-header">
                  <div>
                    <h3>{editingExamId ? "Edit Exam" : "Create Exam"}</h3>
                    <p>Enter examination details.</p>
                  </div>
                  <button onClick={resetExamForm}>×</button>
                </div>

                <form onSubmit={handleExamSubmit}>
                  <label>Exam Code</label>
                  <input
                    value={examForm.examCode}
                    onChange={(e) => setExamForm({
                      ...examForm, examCode: e.target.value
                    })}
                    placeholder="EXAM001"
                    required
                  />

                  <label>Exam Name</label>
                  <input
                    value={examForm.examName}
                    onChange={(e) => setExamForm({
                      ...examForm, examName: e.target.value
                    })}
                    placeholder="Internal Assessment 1"
                    required
                  />

                  <label>Course</label>
                  <input
                    value={examForm.course}
                    onChange={(e) => setExamForm({
                      ...examForm, course: e.target.value
                    })}
                    placeholder="B.Tech"
                  />

                  <label>Exam Date</label>
                  <input
                    type="date"
                    value={examForm.examDate}
                    onChange={(e) => setExamForm({
                      ...examForm, examDate: e.target.value
                    })}
                    required
                  />

                  <div className="marks-form-row">
                    <div>
                      <label>Total Marks</label>
                      <input
                        type="number"
                        min="1"
                        value={examForm.totalMarks}
                        onChange={(e) => setExamForm({
                          ...examForm, totalMarks: e.target.value
                        })}
                        required
                      />
                    </div>
                    <div>
                      <label>Passing Marks</label>
                      <input
                        type="number"
                        min="0"
                        value={examForm.passingMarks}
                        onChange={(e) => setExamForm({
                          ...examForm, passingMarks: e.target.value
                        })}
                        required
                      />
                    </div>
                  </div>

                  <label>Status</label>
                  <select
                    value={examForm.status}
                    onChange={(e) => setExamForm({
                      ...examForm, status: e.target.value
                    })}
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <div className="marks-modal-actions">
                    <button
                      type="button"
                      className="marks-cancel-btn"
                      onClick={resetExamForm}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="marks-primary-btn">
                      Save Exam
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showMarkForm && (
            <div
              className="marks-modal-overlay"
              onClick={resetMarkForm}
            >
              <div
                className="marks-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="marks-modal-header">
                  <div>
                    <h3>{editingMarkId ? "Edit Marks" : "Add Student Marks"}</h3>
                    <p>Enter the student's examination result.</p>
                  </div>
                  <button onClick={resetMarkForm}>×</button>
                </div>

                <form onSubmit={handleMarkSubmit}>
                  <label>Student</label>
                  <select
                    value={markForm.studentId}
                    onChange={(e) => setMarkForm({
                      ...markForm, studentId: e.target.value
                    })}
                    required
                  >
                    <option value="">Select student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.studentCode})
                      </option>
                    ))}
                  </select>

                  <label>Exam</label>
                  <select
                    value={markForm.examId}
                    onChange={(e) => setMarkForm({
                      ...markForm, examId: e.target.value
                    })}
                    required
                  >
                    <option value="">Select exam</option>
                    {exams.map((exam) => (
                      <option key={exam.id} value={exam.id}>
                        {exam.examName} ({exam.examCode})
                      </option>
                    ))}
                  </select>

                  <label>Marks Obtained</label>
                  <input
                    type="number"
                    min="0"
                    max={
                      exams.find(
                        (exam) => Number(exam.id) === Number(markForm.examId)
                      )?.totalMarks || undefined
                    }
                    value={markForm.marksObtained}
                    onChange={(e) => setMarkForm({
                      ...markForm, marksObtained: e.target.value
                    })}
                    required
                  />

                  <label>Remarks</label>
                  <textarea
                    rows="3"
                    value={markForm.remarks}
                    onChange={(e) => setMarkForm({
                      ...markForm, remarks: e.target.value
                    })}
                    placeholder="Optional remarks"
                  />

                  <div className="marks-modal-actions">
                    <button
                      type="button"
                      className="marks-cancel-btn"
                      onClick={resetMarkForm}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="marks-primary-btn">
                      Save Marks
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

export default Marks;
