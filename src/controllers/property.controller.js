const Property = require("../models/Property");

// -------------------- CREATE PROPERTY (ADMIN) --------------------
exports.createProperty = async(req, res) => {
    try {
        // Collect uploaded images
        const images = req.files ? req.files.map((file) => file.path) : [];

        const property = await Property.create({
            ...req.body,
            images
        });

        res.status(201).json({
            success: true,
            message: "Property created successfully",
            data: property
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- GET ALL PROPERTIES (PUBLIC) --------------------
exports.getAllProperties = async(req, res) => {
    try {
        const properties = await Property.find({ isAvailable: true });
        res.json({
            success: true,
            count: properties.length,
            data: properties
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- GET PROPERTY BY ID (PUBLIC) --------------------
exports.getPropertyById = async(req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (!property) {
            return res.status(404).json({ message: "Property not found" });
        }

        res.json({ success: true, data: property });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- UPDATE PROPERTY (ADMIN) --------------------
exports.updateProperty = async(req, res) => {
    try {
        const images = req.files ? req.files.map((file) => file.path) : [];
        const updateData = {...req.body };

        // If new images uploaded, add them
        if (images.length) updateData.images = images;

        const property = await Property.findByIdAndUpdate(
            req.params.id,
            updateData, { new: true }
        );

        if (!property) {
            return res.status(404).json({ message: "Property not found" });
        }

        res.json({
            success: true,
            message: "Property updated successfully",
            data: property
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// -------------------- DELETE PROPERTY (ADMIN) --------------------
exports.deleteProperty = async(req, res) => {
    try {
        const property = await Property.findByIdAndDelete(req.params.id);

        if (!property) {
            return res.status(404).json({ message: "Property not found" });
        }

        res.json({
            success: true,
            message: "Property deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};