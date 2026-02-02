const express = require("express");
const User = require("../models/User");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    const user = new User({ name, email, password });
    await user.save();

    res.json({ message: "User Registered" });
});

// LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (user) {
        res.json({ message: "Login Success", user });
    } else {
        res.status(401).json({ message: "Invalid Credentials" });
    }
});

// READ ALL USERS
router.get("/", async (req, res) => {
    const users = await User.find();
    res.json(users);
});

// UPDATE USER
router.put("/:id", async (req, res) => {
    await User.findByIdAndUpdate(req.params.id, req.body);
    res.json({ message: "User Updated" });
});

// DELETE USER
router.delete("/:id", async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User Deleted" });
});

module.exports = router;
