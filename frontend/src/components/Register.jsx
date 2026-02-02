import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaCamera } from "react-icons/fa"; 
import { locationData } from "../data/locationData"; 
import "./Auth.css";

function Register() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: "", email: "", password: "", mobile: "", 
        address: "", designation: "", country: "", state: "", district: "",
        photo: null // Changed from profilePic to photo
    });

    const countries = Object.keys(locationData);
    const states = formData.country ? Object.keys(locationData[formData.country]) : [];
    const districts = (formData.country && formData.state) ? locationData[formData.country][formData.state] : [];

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        
        if (name === "photo") { // Updated
            setFormData({ ...formData, photo: files[0] });
        } else if (name === "country") {
            setFormData({ ...formData, country: value, state: "", district: "" });
        } else if (name === "state") {
            setFormData({ ...formData, state: value, district: "" });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        const data = new FormData();
        // Append all text fields and the file
        Object.keys(formData).forEach(key => {
            if (formData[key] !== null) {
                data.append(key, formData[key]);
            }
        });

        try {
            const res = await axios.post("http://localhost:5000/register", data, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            alert(res.data.message || "Registration Successful!");
            navigate("/"); 
        } catch (err) {
            alert(err.response?.data?.message || "Error registering user");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card register-width">
                <h2>Create Account</h2>
                <form onSubmit={handleRegister}>
                    <div className="form-grid">
                        <input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
                        <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
                        
                        <div className="password-wrapper">
                            <input 
                                name="password" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Password" 
                                value={formData.password} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>

                        <input name="mobile" placeholder="Mobile Number" value={formData.mobile} onChange={handleChange} required />
                        <input name="designation" placeholder="Designation" value={formData.designation} onChange={handleChange} required />
                        <input name="address" placeholder="Full Address" value={formData.address} onChange={handleChange} required />
                    </div>

                    <div className="file-upload-section">
                        <label htmlFor="photo" className="file-label">
                            <FaCamera /> {formData.photo ? formData.photo.name : "Upload Profile Photo"}
                        </label>
                        <input 
                            id="photo"
                            name="photo" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleChange} 
                            style={{ display: 'none' }} 
                        />
                    </div>

                    <div className="dropdown-group">
                        <label>Location Details</label>
                        <select name="country" value={formData.country} onChange={handleChange} required>
                            <option value="">Select Country</option>
                            {countries.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>

                        <select name="state" value={formData.state} onChange={handleChange} disabled={!formData.country} required>
                            <option value="">Select State</option>
                            {states.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>

                        <select name="district" value={formData.district} onChange={handleChange} disabled={!formData.state} required>
                            <option value="">Select District</option>
                            {districts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <button type="submit" className="auth-btn">Register</button>
                </form>
                <p className="switch-text">
                    Already have an account? <Link to="/" className="switch-link">Login here</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;