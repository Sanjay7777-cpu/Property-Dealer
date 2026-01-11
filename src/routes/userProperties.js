const express = require("express");
const router = express.Router();
const Property = require("../models/Property");
const isUser = require("../middleware/isUser");

// Show all properties to users
router.get("/properties", isUser, async(req, res) => {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.render("user/properties", {
        user: req.session.user,
        properties
    });
});

module.exports = router;