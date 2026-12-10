
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const USERS_FILE = path.join(__dirname, "data", "users.json");

// Check required environment variables
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from your .env file.");
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(express.static(path.join(__dirname, "public")));

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            maxAge: 60 * 60 * 1000
        }
    })
);

// Read users from JSON file
async function readUsers() {
    const data = await fs.readFile(USERS_FILE, "utf8");
    const users = JSON.parse(data);

    if (!Array.isArray(users)) {
        throw new Error("Invalid users data.");
    }

    return users;
}

// Save users to JSON file
async function saveUsers(users) {
    await fs.writeFile(
        USERS_FILE,
        JSON.stringify(users, null, 2),
        "utf8"
    );
}

// Protect dashboard and account routes
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/");
    }

    next();
}

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Registration page
app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "register.html"));
});

// Register a new user
app.post("/api/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanUsername.length < 3 || cleanUsername.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Username must be 3–30 characters long."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 8 || !/\d/.test(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters and contain a number."
            });
        }

        const users = await readUsers();

        const existingUser = users.find(
            user =>
                user.username.toLowerCase() === cleanUsername.toLowerCase() ||
                user.email === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            id: crypto.randomUUID(),
            username: cleanUsername,
            email: cleanEmail,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        await saveUsers(users);

        return res.status(201).json({
            success: true,
            message: "Registration successful! You can now log in."
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });
    }
});

// Login
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();
        const users = await readUsers();

        const user = users.find(
            item => item.email === cleanEmail
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error("Session error:", error);

                return res.status(500).json({
                    success: false,
                    message: "Unable to start your session."
                });
            }

            req.session.userId = user.id;

            req.session.save((saveError) => {
                if (saveError) {
                    console.error("Session save error:", saveError);

                    return res.status(500).json({
                        success: false,
                        message: "Unable to save your session."
                    });
                }

                return res.json({
                    success: true,
                    message: "Login successful!",
                    username: user.username
                });
            });
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });
    }
});

// Get current logged-in user
app.get("/api/me", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: "Not logged in."
            });
        }

        const users = await readUsers();

        const user = users.find(
            item => item.id === req.session.userId
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found."
            });
        }

        return res.json({
            success: true,
            username: user.username,
            email: user.email
        });

    } catch (error) {
        console.error("User lookup error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve user information."
        });
    }
});

// Protected dashboard
app.get("/dashboard", requireLogin, (req, res) => {
    res.sendFile(
        path.join(__dirname, "views", "dashboard.html")
    );
});

// Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to log out."
            });
        }

        res.clearCookie("connect.sid");

        return res.json({
            success: true,
            message: "Logged out successfully."
        });
    });
});

// Delete Account
app.delete("/api/account", requireLogin, async (req, res) => {
    try {
        const { password } = req.body;

        if (typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Password is required."
            });
        }

        const userId = req.session.userId;
        const users = await readUsers();

        const user = users.find(item => item.id === userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        // Verify current password
        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password. Account was not deleted."
            });
        }

        // Remove account from users file
        const updatedUsers = users.filter(
            item => item.id !== userId
        );

        await saveUsers(updatedUsers);

        // Destroy session
        req.session.destroy((error) => {
            if (error) {
                console.error("Session destruction error:", error);

                return res.status(500).json({
                    success: false,
                    message: "Account deleted, but session cleanup failed."
                });
            }

            res.clearCookie("connect.sid");

            return res.json({
                success: true,
                message: "Account deleted successfully."
            });
        });

    } catch (error) {
        console.error("Account deletion error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete account. Please try again."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
