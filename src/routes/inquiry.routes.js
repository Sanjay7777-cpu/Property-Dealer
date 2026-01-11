const express = require("express");
const router = express.Router();

const {
    createInquiry,
    getAllInquiries,
    updateInquiryStatus
} = require("../controllers/inquiry.controller");

const auth = require("../middleware/auth.middleware");
const admin = require("../middleware/admin.middleware");

// PUBLIC ROUTE
router.post("/", createInquiry);

// ADMIN ROUTES
router.get("/", auth, admin, getAllInquiries);
router.put("/:id", auth, admin, updateInquiryStatus);

module.exports = router;