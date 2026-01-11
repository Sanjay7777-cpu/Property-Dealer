require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const flash = require("connect-flash");
const axios = require("axios");
const watchlistRoutes = require("./routes/watchlist");
const connectDB = require("./config/db");
const routes = require("./routes");
const authMiddleware = require("./middleware/auth");
const adminRoutes = require("./routes/admin.routes");

const app = express();
const propertyRoutes = require("./routes/properties");
const dashboardRoutes = require("./routes/dashboard");
const adminPropertiesRoutes = require("./routes/adminProperties");

// ---------------- MIDDLEWARE ----------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from 'public'
app.use(express.static(path.join(__dirname, "public")));

// Serve uploaded images
// Assuming uploads folder is at project root: RajProperty/uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));



// ---------------- VIEW ENGINE ----------------
// Views folder inside src/views
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views")); // points to src/views

// ---------------- SESSION & FLASH ----------------
app.use(
    session({
        secret: process.env.SESSION_SECRET || "secret",
        resave: false,
        saveUninitialized: false,
    })
);
app.use(flash());

// ---------------- GLOBAL VARIABLES ----------------
app.use((req, res, next) => {
    res.locals.messages = req.flash();
    res.locals.user = req.session.user || null;
    next();
});

// ---------------- DATABASE ----------------
connectDB();

// ---------------- ROUTES ----------------
app.use("/", routes);
app.use("/admin", adminRoutes);
app.use("/properties", propertyRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/admin/properties", adminPropertiesRoutes);
app.use("/watchlist", watchlistRoutes);


// ---------------- HOME ----------------


app.get("/", async(req, res) => {
    try {
        const { data } = await axios.get(
            `http://localhost:${process.env.PORT || 3000}/api/properties`
        );
        res.render("index", { properties: data.data });
    } catch (err) {
        console.error("Error fetching properties:", err.message);
        res.render("index", { properties: [] });
    }
});

// ---------------- DASHBOARD ----------------
app.get("/dashboard", authMiddleware, (req, res) => {
    res.render("dashboard", { user: req.session.user });
});

// ---------------- ADMIN LOGIN ROUTE FIX ----------------
// In admin.routes.js, make sure you render with correct path
// Example in admin.routes.js:
// router.get("/login", (req, res) => {
//     res.render("admin/adminLogin"); // points to src/views/admin/adminLogin.ejs
// });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});