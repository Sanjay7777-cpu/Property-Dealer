const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// ---------------- DEBUG LOG ----------------
console.log("✅ auth.routes.js loaded");

// ---------------- REGISTER ROUTES ----------------

// GET register page
router.get("/register", (req, res) => {
    console.log("✅ /register route hit");
    res.render("register");
});

// POST register form
router.post("/register", async(req, res) => {
    console.log("Form submitted:", req.body); // debug

    const { name, email, password } = req.body;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            req.flash("error", "Email already registered");
            return res.redirect("/register");
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const user = new User({ name, email, password: hashedPassword });
        await user.save();

        console.log("✅ User registered:", user.email); // debug
        req.flash("success", "Registration successful, login now!");
        res.redirect("/login");
    } catch (err) {
        console.error("❌ Registration error:", err);
        req.flash("error", "Server error");
        res.redirect("/register");
    }
});

// ---------------- LOGIN ROUTES ----------------

// GET login page
router.get("/login", (req, res) => {
    console.log("✅ /login route hit");
    res.render("login");
});

// POST login form
router.post("/login", async(req, res) => {
    console.log("Login form submitted:", req.body); // debug
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            req.flash("error", "Invalid email or password");
            return res.redirect("/login");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            req.flash("error", "Invalid email or password");
            return res.redirect("/login");
        }

        // Login success → store in session
        req.session.user = { id: user._id, name: user.name, email: user.email };
        console.log("✅ User logged in:", user.email); // debug
        res.redirect("/dashboard"); // Protected page
    } catch (err) {
        console.error("❌ Login error:", err);
        req.flash("error", "Server error");
        res.redirect("/login");
    }
});

// ---------------- LOGOUT ROUTE ----------------
router.get("/logout", (req, res) => {
    if (req.session.user) {
        console.log("✅ User logged out:", req.session.user.email); // debug
    }
    req.session.destroy(() => res.redirect("/login"));
});

module.exports = router;