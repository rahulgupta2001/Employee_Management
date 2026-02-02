import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrash, FaUser, FaGraduationCap, FaSignOutAlt, FaPlus, FaSearch } from "react-icons/fa";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDesignation, setFilterDesignation] = useState("");
  
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); 
  const [selectedId, setSelectedId] = useState(null);
  
  // Main form data
  const [formData, setFormData] = useState({
    name: "", email: "", mobile: "", designation: "", 
    address: "", country: "", state: "", district: "", qualifications: []
  });

  // State for the temporary qualification row being built
  const [tempQual, setTempQual] = useState({
    qualification: "", passingYear: "", percentage: "", collegeName: ""
  });

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users");
    }
  };

  useEffect(() => { 
    const loggedInUser = JSON.parse(localStorage.getItem("user"));
    if (!loggedInUser || loggedInUser.role !== "admin") {
      navigate("/");
    } else {
      fetchUsers(); 
    }
  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("user");
      navigate("/");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axios.delete(`http://localhost:5000/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert("Delete failed");
      }
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterDesignation === "" || user.designation === filterDesignation;
    return matchesSearch && matchesFilter;
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Qualification builder handlers
  const handleTempQualChange = (e) => {
    setTempQual({ ...tempQual, [e.target.name]: e.target.value });
  };

  const addQualRow = () => {
    if (!tempQual.qualification || !tempQual.passingYear) return alert("Fill qualification details");
    setFormData({
      ...formData,
      qualifications: [...formData.qualifications, tempQual]
    });
    setTempQual({ qualification: "", passingYear: "", percentage: "", collegeName: "" });
  };

  const removeQualRow = (index) => {
    const updated = formData.qualifications.filter((_, i) => i !== index);
    setFormData({ ...formData, qualifications: updated });
  };

  const openModal = (mode, user = null) => {
    setModalMode(mode);
    if (user) {
      setSelectedId(user._id);
      setFormData({
        name: user.name || "",
        email: user.email || "",
        mobile: user.mobile || "",
        designation: user.designation || "",
        address: user.address || "",
        country: user.country || "",
        state: user.state || "",
        district: user.district || "",
        qualifications: user.qualifications || []
      });
    } else {
      setFormData({ name: "", email: "", mobile: "", designation: "", address: "", country: "", state: "", district: "", qualifications: [] });
    }
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === "edit") {
        await axios.put(`http://localhost:5000/users/${selectedId}`, formData);
        alert("User Updated Successfully");
      } else if (modalMode === "add") {
        await axios.post("http://localhost:5000/register", formData);
        alert("User Added Successfully");
      }
      closeModal();
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-top">
          <h2 className="brand">Admin Pro</h2>
          <nav>
            <ul>
              <li className="active">Dashboard</li>
              <li>Reports</li>
            </ul>
          </nav>
        </div>
        <button className="admin-logout-btn" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="admin-header">
          <h1>User Management</h1>
          <button className="add-btn" onClick={() => openModal("add")}>
            <FaPlus /> Add New User
          </button>
        </header>

        <section className="toolbar-section">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          <select className="filter-dropdown" onChange={(e) => setFilterDesignation(e.target.value)}>
            <option value="">All Designations</option>
            <option value="Developer">Developer</option>
            <option value="Manager">Manager</option>
            <option value="Designer">Designer</option>
          </select>
        </section>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Designation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u._id}>
                  <td className="user-name-cell">{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge">{u.designation || "N/A"}</span></td>
                  <td className="action-buttons">
                    <button className="btn-icon view" title="View" onClick={() => openModal("view", u)}><FaEye /></button>
                    <button className="btn-icon edit" title="Edit" onClick={() => openModal("edit", u)}><FaEdit /></button>
                    <button className="btn-icon delete" title="Delete" onClick={() => handleDelete(u._id)}><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large"> {/* Always large to fit all fields */}
            <div className="modal-header">
              <h3>
                {modalMode === "view" ? "User Profile Detail" : modalMode === "edit" ? "Edit User Information" : "Add New User"}
              </h3>
              <button className="close-x" onClick={closeModal}>&times;</button>
            </div>

            <div className="modal-body">
              {modalMode === "view" ? (
                /* VIEW MODE */
                <div className="view-profile">
                  <div className="profile-top">
                    <div className="view-avatar"><FaUser /></div>
                    <div className="profile-titles">
                      <h4>{formData.name}</h4>
                      <span className="badge">{formData.designation}</span>
                    </div>
                  </div>
                  <div className="view-grid">
                    <div className="info-box"><strong>Email</strong> {formData.email}</div>
                    <div className="info-box"><strong>Phone</strong> {formData.mobile || "N/A"}</div>
                    <div className="info-box"><strong>Address</strong> {formData.address || "N/A"}</div>
                    <div className="info-box"><strong>Location</strong> {formData.district}, {formData.state}, {formData.country}</div>
                  </div>
                  <div className="view-qual-section">
                    <h5><FaGraduationCap /> Qualifications</h5>
                    <table className="mini-table">
                        <thead>
                          <tr><th>Qualification</th><th>Year</th><th>%</th><th>College</th></tr>
                        </thead>
                        <tbody>
                          {formData.qualifications.map((q, i) => (
                            <tr key={i}><td>{q.qualification}</td><td>{q.passingYear}</td><td>{q.percentage}%</td><td>{q.collegeName}</td></tr>
                          ))}
                        </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* EDIT & ADD MODE */
                <form onSubmit={handleSubmit} className="modal-form">
                  <div className="form-section-title">Personal Details</div>
                  <div className="form-grid">
                    <div className="input-group"><label>Full Name</label><input name="name" value={formData.name} onChange={handleInputChange} required /></div>
                    <div className="input-group"><label>Email Address</label><input name="email" value={formData.email} onChange={handleInputChange} required /></div>
                    <div className="input-group"><label>Mobile Number</label><input name="mobile" value={formData.mobile} onChange={handleInputChange} /></div>
                    <div className="input-group"><label>Designation</label><input name="designation" value={formData.designation} onChange={handleInputChange} /></div>
                  </div>

                  <div className="form-section-title">Location & Address</div>
                  <div className="form-grid">
                    <div className="input-group"><label>Full Address</label><input name="address" value={formData.address} onChange={handleInputChange} /></div>
                    <div className="input-group"><label>Country</label><input name="country" value={formData.country} onChange={handleInputChange} /></div>
                    <div className="input-group"><label>State</label><input name="state" value={formData.state} onChange={handleInputChange} /></div>
                    <div className="input-group"><label>District / City</label><input name="district" value={formData.district} onChange={handleInputChange} /></div>
                  </div>

                  <div className="form-section-title">Academic Qualifications</div>
                  <div className="qual-builder-row">
                    <input name="qualification" placeholder="Degree" value={tempQual.qualification} onChange={handleTempQualChange} />
                    <input name="passingYear" placeholder="Year" value={tempQual.passingYear} onChange={handleTempQualChange} />
                    <input name="percentage" placeholder="%" value={tempQual.percentage} onChange={handleTempQualChange} />
                    <input name="collegeName" placeholder="College" value={tempQual.collegeName} onChange={handleTempQualChange} />
                    <button type="button" className="add-row-btn" onClick={addQualRow}><FaPlus /> Add</button>
                  </div>

                  <table className="mini-table editable-table">
                    <thead>
                      <tr><th>Qualification</th><th>Year</th><th>%</th><th>College</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {formData.qualifications.map((q, i) => (
                        <tr key={i}>
                          <td>{q.qualification}</td>
                          <td>{q.passingYear}</td>
                          <td>{q.percentage}%</td>
                          <td>{q.collegeName}</td>
                          <td><button type="button" className="text-danger" onClick={() => removeQualRow(i)}><FaTrash /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="modal-actions">
                    <button type="submit" className="save-btn">{modalMode === "edit" ? "Update All Info" : "Create User"}</button>
                    <button type="button" className="cancel-btn" onClick={closeModal}>Cancel</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;