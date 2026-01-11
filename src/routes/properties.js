const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const isAuth = require("../middleware/isAuth");
const isAdmin = require("../middleware/isAdmin");

/* PUBLIC – LIST PROPERTIES */
router.get("/", async(req, res) => {
    const properties = await Property.find();
    res.render("properties/list", { properties });
});

/* PUBLIC – PROPERTY DETAIL */
router.get("/:id", async(req, res) => {
    const property = await Property.findById(req.params.id);
    res.render("properties/detail", { property });
});

/* ADMIN – ADD PROPERTY FORM */
router.get("/admin/add", isAuth, isAdmin, (req, res) => {
    res.render("properties/add");
});

/* ADMIN – ADD PROPERTY */
router.post("/admin/add", isAuth, isAdmin, async(req, res) => {
    await Property.create({
        ...req.body,
        createdBy: req.user.id
    });
    res.redirect("/properties");
});
router.get("/:id", async (req, res) => {
    const property = await Property.findById(req.params.id);
    res.render("properties/detail", { property });
});
/* ADMIN – EDIT FORM */
router.get("/admin/edit/:id", isAuth, isAdmin, async(req, res) => {
    const property = await Property.findById(req.params.id);
    res.render("properties/edit", { property });
});

/* ADMIN – UPDATE */
router.post("/admin/edit/:id", isAuth, isAdmin, async(req, res) => {
    await Property.findByIdAndUpdate(req.params.id, req.body);
    res.redirect("/properties");
});

/* ADMIN – DELETE */
router.post("/admin/delete/:id", isAuth, isAdmin, async(req, res) => {
    await Property.findByIdAndDelete(req.params.id);
    res.redirect("/properties");
});

module.exports = router;