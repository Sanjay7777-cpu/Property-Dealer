const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const isAuth = require("../middleware/isAuth");

router.get("/", isAuth, async (req, res) => {
    const properties = await Property.find().sort({ createdAt: -1 });

    res.render("dashboard", {
        user: req.session.user,
        properties
    });
});

module.exports = router;
