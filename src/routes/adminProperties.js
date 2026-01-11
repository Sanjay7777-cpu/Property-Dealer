const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const isAdmin = require("../middleware/isAdmin");
const upload = require("../middleware/upload");

// ---------------- DASHBOARD ----------------
router.get("/dashboard", isAdmin, async(req, res) => {
    try {
        const properties = await Property.find().sort({ createdAt: -1 });
        res.render("adminDashboard", {
            admin: req.session.admin,
            properties
        });
    } catch (err) {
        console.error(err);
        res.send("Error loading dashboard");
    }
});

// ---------------- ADD PROPERTY ----------------
router.get("/add", isAdmin, (req, res) => {
    res.render("properties/add");
});

router.post("/add", isAdmin, upload.single("image"), async(req, res) => {
    try {
        if (!req.file) {
            return res.send("Image is required");
        }

        await Property.create({
            title: req.body.title,
            location: req.body.location,
            price: req.body.price,
            type: req.body.type,
            description: req.body.description,
            image: req.file ? "uploads/properties/" + req.file.filename : "",
            createdBy: req.session.admin.id
        });

        res.redirect("/admin/properties/dashboard");
    } catch (err) {
        console.error("Error adding property:", err);
        res.send("Error adding property");
    }
});

// ---------------- EDIT PROPERTY ----------------
router.get("/edit/:id", isAdmin, async(req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) return res.send("Property not found");
        res.render("properties/edit", { property });
    } catch (err) {
        console.error(err);
        res.send("Error loading property");
    }
});

router.post("/edit/:id", isAdmin, upload.single("image"), async(req, res) => {
    try {
        const updateData = {
            title: req.body.title,
            location: req.body.location,
            price: req.body.price,
            type: req.body.type,
            description: req.body.description
        };

        if (req.file) {
            updateData.image = req.file.filename; // ✅ ONLY filename
        }

        await Property.findByIdAndUpdate(req.params.id, updateData);
        res.redirect("/admin/properties/dashboard");
    } catch (err) {
        console.error(err);
        res.send("Error updating property");
    }
});

// ---------------- DELETE PROPERTY ----------------
router.post("/delete/:id", isAdmin, async(req, res) => {
    try {
        await Property.findByIdAndDelete(req.params.id);
        res.redirect("/admin/properties/dashboard");
    } catch (err) {
        console.error(err);
        res.send("Error deleting property");
    }
});

module.exports = router;