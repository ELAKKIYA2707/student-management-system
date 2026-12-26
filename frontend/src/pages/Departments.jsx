
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Building2 } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import {
  getAllDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment
} from "../services/departmentService";
import "./Departments.css";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    departmentCode: "",
    departmentName: "",
    description: "",
    status: "Active"
  });

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllDepartments();
      setDepartments(data);
    } catch {
      setError("Unable to load departments. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({
      departmentCode: "",
      departmentName: "",
      description: "",
      status: "Active"
    });
    setShowForm(true);
  };

  const openEdit = (department) => {
    setEditingId(department.id);
    setForm({
      departmentCode: department.departmentCode || "",
      departmentName: department.departmentName || "",
      description: department.description || "",
      status: department.status || "Active"
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateDepartment(editingId, form);
      } else {
        await addDepartment(form);
      }

      setShowForm(false);
      await fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to save department. Check for duplicate code or name.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;

    try {
      await deleteDepartment(id);
      await fetchDepartments();
    } catch {
      alert("Unable to delete department.");
    }
  };

  const filteredDepartments = departments.filter((department) =>
    `${department.departmentCode} ${department.departmentName} ${department.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Header />

        <div className="department-page">
          <div className="department-heading">
            <div>
              <h1>Departments</h1>
              <p>Manage your institution's academic departments.</p>
            </div>

            <button className="department-add-btn" onClick={openAdd}>
              <Plus size={18} /> Add Department
            </button>
          </div>

          <div className="department-summary">
            <div className="department-summary-icon">
              <Building2 size={25} />
            </div>
            <div>
              <p>Total Departments</p>
              <h2>{departments.length}</h2>
            </div>
          </div>

          <div className="department-table-card">
            <div className="department-toolbar">
              <h3>Department List</h3>
              <div className="department-search">
                <Search size={17} />
                <input
                  placeholder="Search departments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <p className="department-message">Loading departments...</p>
            ) : error ? (
              <p className="department-error">{error}</p>
            ) : filteredDepartments.length === 0 ? (
              <p className="department-message">No departments found. Add your first department.</p>
            ) : (
              <div className="department-table-wrapper">
                <table className="department-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Department Name</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDepartments.map((department) => (
                      <tr key={department.id}>
                        <td><strong>{department.departmentCode}</strong></td>
                        <td>{department.departmentName}</td>
                        <td>{department.description || "—"}</td>
                        <td>
                          <span className={`department-status ${department.status?.toLowerCase()}`}>
                            {department.status}
                          </span>
                        </td>
                        <td>
                          <div className="department-actions">
                            <button onClick={() => openEdit(department)} title="Edit">
                              <Pencil size={17} />
                            </button>
                            <button onClick={() => handleDelete(department.id)} title="Delete">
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
        <div className="department-modal-overlay">
          <div className="department-modal">
            <div className="department-modal-heading">
              <h2>{editingId ? "Edit Department" : "Add Department"}</h2>
              <button onClick={() => setShowForm(false)}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Department Code *</label>
              <input
                name="departmentCode"
                value={form.departmentCode}
                onChange={handleChange}
                placeholder="e.g. CSE"
                required
              />

              <label>Department Name *</label>
              <input
                name="departmentName"
                value={form.departmentName}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter department description"
              />

              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="department-modal-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit">
                  {editingId ? "Update Department" : "Save Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Departments;
