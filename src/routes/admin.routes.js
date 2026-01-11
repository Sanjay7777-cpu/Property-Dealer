const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const Property = require("../models/Property"); // <-- add this

// Middleware to protect admin routes
function adminAuth(req, res, next) {
    if (!req.session.admin) {
        return res.redirect("/admin/login");
    }

    // Ensure role exists and is 'admin'
    if (!req.session.admin.role || req.session.admin.role !== "admin") {
        return res.send("Access denied: You are not admin");
    }

    next();
}

// ---------------- ADMIN REGISTER ----------------
// Only allow one-time registration (or remove later)
router.get("/register", async(req, res) => {
    const admins = await Admin.find({});
    if (admins.length > 10) return res.send("Admin already exists");
    res.render("adminRegister"); // create a separate view
});

router.post("/register", async(req, res) => {
    const { name, email, password } = req.body;
    try {
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) return res.send("Admin already exists");

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const admin = new Admin({ name, email, password: hashedPassword });
        await admin.save();
        res.redirect("/admin/login");
    } catch (err) {
        console.error(err);
        res.send("Server error");
    }
});

// ---------------- ADMIN LOGIN ----------------
router.get("/login", (req, res) => {
    res.render("adminLogin");
});

router.post("/login", async(req, res) => {
    const { email, password } = req.body;
    try {
        const admin = await Admin.findOne({ email });
        if (!admin) return res.send("Invalid email or password");

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.send("Invalid email or password");

        // Set session with role
        req.session.admin = {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: "admin" // ✅ Important for middleware
        };

        res.redirect("/admin/dashboard");
    } catch (err) {
        console.error(err);
        res.send("Server error");
    }
});

// ---------------- ADMIN DASHBOARD ----------------
router.get("/dashboard", adminAuth, async(req, res) => {
    try {
        const properties = await Property.find().sort({ createdAt: -1 }); // fetch properties
        res.render("adminDashboard", {
            admin: req.session.admin,
            properties // pass properties to EJS
        });
    } catch (err) {
        console.error(err);
        res.send("Server error loading dashboard");
    }
});

// ---------------- ADMIN LOGOUT ----------------
router.get("/logout", (req, res) => {
    req.session.destroy(() => res.redirect("/admin/login"));
});

module.exports = router;