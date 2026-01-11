const Inquiry = require("../models/Inquiry");

// CREATE INQUIRY (PUBLIC)
exports.createInquiry = async(req, res) => {
    try {
        const { property, name, email, phone, message } = req.body;

        if (!property || !name || !email || !message) {
            return res.status(400).json({ message: "All required fields missing" });
        }

        const inquiry = await Inquiry.create({
            property,
            name,
            email,
            phone,
            message
        });

        res.status(201).json({
            success: true,
            message: "Inquiry submitted successfully",
            data: inquiry
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET ALL INQUIRIES (ADMIN)
exports.getAllInquiries = async(req, res) => {
    try {
        const inquiries = await Inquiry.find()
            .populate("property", "title location price")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: inquiries.length,
            data: inquiries
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE INQUIRY STATUS (ADMIN)
exports.updateInquiryStatus = async(req, res) => {
    try {
        const inquiry = await Inquiry.findByIdAndUpdate(
            req.params.id, { status: req.body.status }, { new: true }
        );

        if (!inquiry) {
            return res.status(404).json({ message: "Inquiry not found" });
        }

        res.json({
            success: true,
            message: "Inquiry status updated",
            data: inquiry
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};