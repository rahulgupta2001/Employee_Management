const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Serve the 'uploads' folder statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

if (!fs.existsSync("./uploads")) {
    fs.mkdirSync("./uploads");
}

// --- MONGODB CONNECTION ---
mongoose.connect("mongodb://127.0.0.1:27017/mern_auth")
    .then(() => console.log("✅ MongoDB Connected: mern_auth"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// --- USER SCHEMA ---
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "user" },
    mobile: String,
    address: String,
    designation: String,
    country: String,
    state: String,
    district: String,
     photo: { 
        type: String, 
        default: "default-profile.png" // This is saved if the user skips upload
    },
    qualifications: { type: Array, default: [] } 
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

// --- MULTER CONFIGURATION ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});
const upload = multer({ storage: storage });

// --- ROUTES ---

// 1. GET ALL USERS (CRITICAL: Added this for Admin Dashboard)
app.get("/users", async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: "Error fetching users list" });
    }
});

// 2. REGISTER
// REGISTER: Updated to handle Profile Photo via Multer
app.post("/register", upload.single("photo"), async (req, res) => {
    try {
        // Now req.body will contain your text fields (email, name, etc.)
        const { email, password, name } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already registered." });
        }

        // Prepare user data
        let userData = { ...req.body };

        // If a photo was uploaded, save the filename to the 'photo' field
        if (req.file) {
            userData.photo = req.file.filename;
        }

        const user = new User(userData);
        await user.save();

        res.status(201).json({ message: "Registration Successful!" });
    } catch (err) {
        console.error("Registration Error:", err.message);
        res.status(500).json({ message: "Server error: " + err.message });
    }
});
// 3. LOGIN
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password });
        
        if (user) {
            const userResponse = user.toObject();
            delete userResponse.password;
            res.json({ message: "Login Successful", user: userResponse });
        } else {
            res.status(401).json({ message: "Invalid Email or Password." });
        }
    } catch (err) {
        res.status(500).json({ message: "Login Error" });
    }
});

// 4. READ (Single User for Profile)
app.get("/users/:id", async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: "Error fetching profile" });
    }
});

// 5. UPDATE (Handles Profile Photo + Multiple Qualification Images)
app.put("/users/:id", upload.fields([
    { name: "photo", maxCount: 1 }, 
    { name: "qualImages" } 
]), async (req, res) => {
    try {
        let updateData = { ...req.body };

        if (req.body.firstName) {
            updateData.name = `${req.body.firstName} ${req.body.lastName || ""}`.trim();
        }

        if (req.body.qualifications) {
            let parsedQuals = JSON.parse(req.body.qualifications);
            const uploadedQualFiles = req.files["qualImages"] || [];
            let fileIndex = 0;

            updateData.qualifications = parsedQuals.map((q) => {
                if (typeof q.image === "string" && q.image.startsWith("FILE_PENDING")) {
                    const filename = uploadedQualFiles[fileIndex]?.filename;
                    fileIndex++;
                    return { ...q, image: filename || "" };
                }
                
                if (q.image && typeof q.image === 'object') {
                    return { ...q, image: "" };
                }
                return q;
            });
        }

        if (req.files["photo"]) {
            updateData.photo = req.files["photo"][0].filename;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id, 
            updateData, 
            { new: true }
        ).select("-password");

        res.json({ message: "Update Successful!", updatedUser });
    } catch (err) {
        console.error("Update error detail:", err);
        res.status(500).json({ message: "Update failed: " + err.message });
    }
});

// 6. DELETE
app.delete("/users/:id", async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted Successfully" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));