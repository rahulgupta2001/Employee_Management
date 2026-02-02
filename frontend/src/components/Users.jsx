import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaPlus, FaSignOutAlt, FaGraduationCap, FaEye, FaTimes, FaCheckCircle, FaExclamationCircle } from "react-icons/fa"; 
import "./Users.css";

const API_URL = "http://localhost:5000";

function Users() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    const [formData, setFormData] = useState({
        firstName: "", lastName: "", email: "", mobile: "",
        designation: "", address: "", country: "", state: "",
        district: "", photo: null
    });

    const [qualifications, setQualifications] = useState([]);
    const [newQual, setNewQual] = useState({
        qualification: "", passingYear: "", percentage: "", collegeName: "", image: null
    });

    const loggedInUser = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        if (!loggedInUser) navigate("/");
        else loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const res = await axios.get(`${API_URL}/users/${loggedInUser._id}`);
            const data = res.data;
            setUser(data);
            resetFormData(data);
            setQualifications(data.qualifications || []);
        } catch (err) {
            console.error("Error loading profile");
        }
    };

    // Helper to reset form to database values
    const resetFormData = (data) => {
        setFormData({
            firstName: data.name?.split(" ")[0] || "",
            lastName: data.name?.split(" ")[1] || "",
            email: data.email || "",
            mobile: data.mobile || "",
            designation: data.designation || "",
            address: data.address || "",
            country: data.country || "",
            state: data.state || "",
            district: data.district || "",
            photo: null 
        });
    };

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to logout?")) {
            localStorage.removeItem("user"); 
            navigate("/"); 
        }
    };

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (files) setFormData({ ...formData, [name]: files[0] });
        else setFormData({ ...formData, [name]: value });
    };

    const handleQualChange = (e) => {
        const { name, value, files } = e.target;
        if (files) setNewQual({ ...newQual, [name]: files[0] });
        else setNewQual({ ...newQual, [name]: value });
    };

    const addQualification = () => {
        if (!newQual.qualification || !newQual.passingYear) return alert("Fill qualification details");
        setQualifications([...qualifications, newQual]);
        setNewQual({ qualification: "", passingYear: "", percentage: "", collegeName: "", image: null });
    };

    const removeQual = (index) => {
        setQualifications(qualifications.filter((_, i) => i !== index));
    };

    const handleViewImage = (imgData) => {
        if (!imgData || (typeof imgData === 'object' && !(imgData instanceof File))) {
            return alert("No image uploaded for this qualification");
        }
        const url = imgData instanceof File ? URL.createObjectURL(imgData) : `${API_URL}/uploads/${imgData}`;
        setPreviewImage(url);
    };

    const handleSave = async () => {
        const data = new FormData();
        const fullName = `${formData.firstName} ${formData.lastName}`.trim();
        
        data.append("name", fullName);
        data.append("mobile", formData.mobile);
        data.append("designation", formData.designation);
        data.append("address", formData.address);
        data.append("country", formData.country);
        data.append("state", formData.state);
        data.append("district", formData.district);

        if (formData.photo) data.append("photo", formData.photo);

        const processedQualifications = qualifications.map((q, index) => {
            if (q.image instanceof File) {
                data.append("qualImages", q.image);
                return { ...q, image: `FILE_PENDING_${index}` };
            }
            return q; 
        });

        data.append("qualifications", JSON.stringify(processedQualifications));

        try {
            const res = await axios.put(`${API_URL}/users/${loggedInUser._id}`, data, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            localStorage.setItem("user", JSON.stringify(res.data.updatedUser)); 
            alert("Information Saved Successfully!");
            setIsEditing(false);
            loadUserData(); 
        } catch (err) {
            alert("Update failed. Ensure server handles multiple files.");
        }
    };

    if (!user) return <div className="loading">Loading...</div>;

    // Logic for Profile Picture Display
    const profileImageSrc = formData.photo 
        ? URL.createObjectURL(formData.photo) // User just picked a new file
        : user.photo 
        ? `${API_URL}/uploads/${user.photo}` // Image from server
        : `https://ui-avatars.com/api/?name=${user.name}&background=random&color=fff&size=128`; // Default initials

    return (
        <div className="profile-container">
            {previewImage && (
                <div className="image-modal-overlay" onClick={() => setPreviewImage(null)}>
                    <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setPreviewImage(null)}><FaTimes /></button>
                        <img src={previewImage} alt="Certificate" />
                    </div>
                </div>
            )}

            <div className="employee-card">
                <div className="header-flex">
                    <h2>Employee Information</h2>
                    <div className="btn-group">
                        {!isEditing ? (
                            <button className="edit-toggle" onClick={() => setIsEditing(true)}>Edit Profile</button>
                        ) : (
                            <button className="cancel-toggle" onClick={() => { setIsEditing(false); resetFormData(user); }}>Cancel</button>
                        )}
                        <button className="logout-btn" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
                    </div>
                </div>

                <div className="profile-display-section">
                    <div className="profile-image-wrapper">
                        <img src={profileImageSrc} alt="Profile" className="profile-pic" />
                    </div>
                </div>

                <div className="form-section">
                    <div className="form-grid">
                        <div className="input-group">
                            <label>First Name</label>
                            <input name="firstName" value={formData.firstName} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>Last Name</label>
                            <input name="lastName" value={formData.lastName} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>Designation</label>
                            <input name="designation" value={formData.designation} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>Phno.</label>
                            <input name="mobile" value={formData.mobile} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>Email (Fixed)</label>
                            <input value={formData.email} disabled className="readonly-input" />
                        </div>
                        <div className="input-group">
                            <label>Profile Photo</label>
                            {isEditing ? (
                                <input type="file" name="photo" onChange={handleChange} accept="image/*" />
                            ) : (
                                <div className="file-status-badge">
                                    {user.photo ? (
                                        <span className="status-text uploaded"><FaCheckCircle /> Photo Saved</span>
                                    ) : (
                                        <span className="status-text empty"><FaExclamationCircle /> No Photo Uploaded</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="address-section">
                        <label>Full Address</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} disabled={!isEditing} />
                    </div>

                    <div className="location-grid">
                        <div className="input-group">
                            <label>Country</label>
                            <input name="country" value={formData.country} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>State</label>
                            <input name="state" value={formData.state} onChange={handleChange} disabled={!isEditing} />
                        </div>
                        <div className="input-group">
                            <label>City / District</label>
                            <input name="district" value={formData.district} onChange={handleChange} disabled={!isEditing} />
                        </div>
                    </div>
                </div>

                <div className="qualification-section">
                    <h3><FaGraduationCap /> Qualification Details</h3>
                    {isEditing && (
                        <div className="qual-builder">
                            <input name="qualification" placeholder="Qualification" value={newQual.qualification} onChange={handleQualChange} />
                            <input name="passingYear" placeholder="Year" value={newQual.passingYear} onChange={handleQualChange} />
                            <input name="percentage" placeholder="%" value={newQual.percentage} onChange={handleQualChange} />
                            <input name="collegeName" placeholder="College Name" value={newQual.collegeName} onChange={handleQualChange} />
                            <input type="file" name="image" onChange={handleQualChange} accept="image/*" />
                            <button type="button" onClick={addQualification} className="add-row-btn"><FaPlus /> Add</button>
                        </div>
                    )}

                    <table className="sketch-table">
                        <thead>
                            <tr>
                                <th>QUALIFICATION</th>
                                <th>YEAR</th>
                                <th>PERCENTAGE</th>
                                <th>COLLEGE NAME</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>
                        <tbody>
                            {qualifications.map((q, i) => (
                                <tr key={i}>
                                    <td>{q.qualification}</td>
                                    <td>{q.passingYear}</td>
                                    <td>{q.percentage}%</td>
                                    <td>{q.collegeName}</td>
                                    <td className="action-cell">
                                        <button className="view-btn" onClick={() => handleViewImage(q.image)}><FaEye /> View</button>
                                        <button className="remove-row-btn" onClick={() => removeQual(i)} disabled={!isEditing}><FaTrash /> Remove</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {isEditing && (
                    <div className="save-container">
                        <button className="sketch-save-btn" onClick={handleSave}>Save Information</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Users;