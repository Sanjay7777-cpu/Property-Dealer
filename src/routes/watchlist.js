const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Property = require("../models/Property");

// Middleware: user must be logged in
function isUser(req, res, next) {
    if (!req.session || !req.session.user) {
        console.log("User session not found!"); // debug
        return res.redirect("/login");
    }
    next();
}

/**
 * ADD TO WATCHLIST
 * POST /watchlist/:propertyId
 */
router.post("/:propertyId", isUser, async(req, res) => {
    try {
        console.log("Watchlist POST hit");
        const propertyId = req.params.propertyId;
        const userId = req.session.user.id; // <-- changed from _id to id
        console.log("User ID:", userId, "Property ID:", propertyId);

        const property = await Property.findById(propertyId);
        if (!property) {
            console.log("Property not found");
            return res.status(404).send("Property not found");
        }

        const user = await User.findById(userId);
        if (!user) {
            console.log("User not found in DB");
            return res.status(404).send("User not found");
        }

        if (!user.watchlist.includes(propertyId)) {
            user.watchlist.push(propertyId);
            await user.save();
            console.log("Property added to watchlist");
        } else {
            console.log("Property already in watchlist");
        }

        res.redirect("/watchlist");
    } catch (err) {
        console.error("Error adding to watchlist:", err);
        res.status(500).send("Error adding to watchlist");
    }
});

router.post("/remove/:propertyId", isUser, async(req, res) => {
    try {
        const propertyId = req.params.propertyId;
        const userId = req.session.user.id; // or _id if your login session uses _id

        const user = await User.findById(userId);
        if (!user) return res.status(404).send("User not found");

        // Remove property from watchlist
        user.watchlist = user.watchlist.filter(
            id => id.toString() !== propertyId
        );
        await user.save();

        console.log(`Property ${propertyId} removed from watchlist`);
        res.redirect("/watchlist");
    } catch (err) {
        console.error("Error removing from watchlist:", err);
        res.status(500).send("Error removing from watchlist");
    }
});

/**
 * VIEW WATCHLIST
 * GET /watchlist
 */
router.get("/", isUser, async(req, res) => {
    try {
        const userId = req.session.user.id; // <-- changed from _id to id
        const user = await User.findById(userId).populate("watchlist");

        res.render("watchlist", { properties: user.watchlist });
    } catch (err) {
        console.error(err);
        res.send("Error loading watchlist");
    }
});

module.exports = router;