const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const path = require("path");
const Pool = require("./db_connection");

const app = express();
const port = 7777;

/* =========================
   MIDDLEWARE (VERY IMPORTANT)
   ========================= */
app.use(express.urlencoded({ extended: true })); // for form data
app.use(express.json()); // for JSON
app.use(express.static("public")); // serve static files

app.use(
    session({
        secret: "secret-key",
        resave: false,
        saveUninitialized: false
    })
);

/* =========================
   ROUTES
   ========================= */

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "home.html"));
});

// Signup page
app.get("/signup", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "signup.html"));
});

// Login page
app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

/* =========================
   SIGNUP LOGIC
   ========================= */
app.post("/signup", async (req, res) => {
    console.log("Signup data:", req.body); // 👈 DEBUG LINE

    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.send("All fields are required");
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await Pool.query(
            "INSERT INTO details (username, email, password) VALUES ($1, $2, $3)",
            [username, email, hashedPassword]
        );

        res.send("Signup successful! Go to login page.");

    } catch (err) {
        console.error("Signup error:", err.message);
        res.send("Signup failed");
    }
});

/* =========================
   LOGIN LOGIC
   ========================= */
app.post("/login", async (req, res) => {
    console.log("Login data:", req.body); // 👈 DEBUG LINE

    const { email, password } = req.body;

    try {
        const result = await Pool.query(
            "SELECT * FROM details WHERE email = $1",
            [email]
        );

        if (result.rows.length === 0) {
            return res.send("User not found");
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.send("Incorrect password");
        }

        req.session.userId = user.id;
        res.send("Login successful!");
    } catch (err) {
        console.error("Login error:", err.message);
        res.send("Login failed");
    }
});

/* =========================
   SERVER START
   ========================= */
app.listen(port, () => {
    console.log("Server running at http://localhost:7777");
});
