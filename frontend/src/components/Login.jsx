import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5000/login", { 
        email, 
        password 
      });

      const loggedInUser = res.data.user; // Get user object from response
      alert(res.data.message);

      // 1. Save user info to localStorage
      localStorage.setItem("user", JSON.stringify(loggedInUser));

      // 2. CHECK ROLE AND REDIRECT
      if (loggedInUser.role === "admin") {
        console.log("Redirecting to Admin Dashboard");
        navigate("/admin"); // Go to Admin Dashboard if role is admin
      } else {
        console.log("Redirecting to User Dashboard");
        navigate("/users"); // Go to User Profile if role is user
      }
      
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Login failed.";
      alert(errorMsg);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-btn">Login</button>
        </form>

        <p className="switch-text">
          Don’t have an account?{" "}
          <Link to="/register" className="switch-link">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;