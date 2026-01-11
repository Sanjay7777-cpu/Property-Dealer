const express = require("express");
const router = express.Router();

console.log("✅ routes/index.js loaded");

router.use("/", require("./auth.routes"));

module.exports = router;