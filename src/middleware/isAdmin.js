module.exports = (req, res, next) => {
    console.log("Session object:", req.session);          // logs entire session
    console.log("Admin session:", req.session.admin);    // logs admin part specifically

    if (!req.session.admin) {
        return res.redirect("/admin/login");
    }

    if (req.session.admin.role !== "admin") {
        return res.send("Access denied: You are not admin");
    }

    next();
};
