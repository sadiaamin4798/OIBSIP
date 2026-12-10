
// =====================================
// COMMON MESSAGE FUNCTION
// =====================================

function showMessage(messageBox, message, type) {
    messageBox.textContent = message;
    messageBox.className = `message ${type}`;
}


// =====================================
// LOGIN PAGE FUNCTIONALITY
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const messageBox = document.getElementById("message");
    const togglePassword = document.getElementById("togglePassword");

    // Show or hide password
    togglePassword.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.textContent = isPassword ? "Hide" : "Show";

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );
    });

    // Login form submission
    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            showMessage(
                messageBox,
                "Please enter your email and password.",
                "error"
            );
            return;
        }

        const loginButton = loginForm.querySelector(".auth-button");

        loginButton.disabled = true;
        loginButton.textContent = "Signing In...";

        messageBox.className = "message";

        try {

            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (!response.ok) {
                showMessage(
                    messageBox,
                    result.message || "Login failed.",
                    "error"
                );
                return;
            }

            showMessage(
                messageBox,
                "Login successful! Redirecting...",
                "success"
            );

            window.location.href = "/dashboard";

        } catch (error) {

            console.error("Login error:", error);

            showMessage(
                messageBox,
                "Unable to connect to the server.",
                "error"
            );

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Sign In";

        }
    });
}


// =====================================
// REGISTRATION PAGE FUNCTIONALITY
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    const usernameInput = document.getElementById("username");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const messageBox = document.getElementById("message");

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // Check password confirmation
        if (password !== confirmPassword) {

            showMessage(
                messageBox,
                "Passwords do not match.",
                "error"
            );

            return;
        }

        // Check password requirements
        if (password.length < 8 || !/\d/.test(password)) {

            showMessage(
                messageBox,
                "Password must contain at least 8 characters and one number.",
                "error"
            );

            return;
        }

        const registerButton = registerForm.querySelector(".auth-button");

        registerButton.disabled = true;
        registerButton.textContent = "Creating Account...";

        messageBox.className = "message";

        try {

            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    username,
                    email,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {

                showMessage(
                    messageBox,
                    result.message || "Registration failed.",
                    "error"
                );

                return;
            }

            showMessage(
                messageBox,
                "Account created successfully! Redirecting to login...",
                "success"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "/";
            }, 1500);

        } catch (error) {

            console.error("Registration error:", error);

            showMessage(
                messageBox,
                "Unable to connect to the server.",
                "error"
            );

        } finally {

            registerButton.disabled = false;
            registerButton.textContent = "Create Account";

        }
    });
}



/* =====================================
   DASHBOARD FUNCTIONALITY
===================================== */

const dashboardPage = document.getElementById("dashboardPage");

if (dashboardPage) {
    const usernameElement = document.getElementById("username");
    const userDetailName = document.getElementById("userDetailName");
    const userEmail = document.getElementById("userEmail");
    const logoutButton = document.getElementById("logoutButton");
    const dashboardMessage = document.getElementById("dashboardMessage");

    // Load logged-in user's information
    async function loadUserDetails() {
        try {
            const response = await fetch("/api/me", {
                credentials: "same-origin"
            });

            if (!response.ok) {
                window.location.href = "/";
                return;
            }

            const user = await response.json();

            usernameElement.textContent = user.username;
            userDetailName.textContent = user.username;
            userEmail.textContent = user.email;

        } catch (error) {
            console.error("Dashboard error:", error);
            dashboardMessage.textContent = "Unable to load account details.";
            dashboardMessage.className = "message error";
        }
    }

    // Logout functionality
    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        try {
            const response = await fetch("/api/logout", {
                method: "POST",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            window.location.href = "/";

        } catch (error) {
            console.error("Logout error:", error);
            dashboardMessage.textContent = "Unable to log out. Please try again.";
            dashboardMessage.className = "message error";

            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
        }
    });

    loadUserDetails();
}



/* =====================================
   DELETE ACCOUNT FUNCTIONALITY
===================================== */

const deleteAccountButton = document.getElementById("deleteAccountButton");

if (deleteAccountButton) {
    const deleteAccountForm = document.getElementById("deleteAccountForm");
    const deletePassword = document.getElementById("deletePassword");
    const confirmDeleteButton = document.getElementById("confirmDeleteButton");
    const cancelDeleteButton = document.getElementById("cancelDeleteButton");
    const deleteMessage = document.getElementById("deleteMessage");

    // Show password confirmation form
    deleteAccountButton.addEventListener("click", () => {
        deleteAccountForm.hidden = false;
        deleteAccountButton.disabled = true;
        deletePassword.focus();
    });

    // Cancel account deletion
    cancelDeleteButton.addEventListener("click", () => {
        deleteAccountForm.hidden = true;
        deleteAccountButton.disabled = false;
        deletePassword.value = "";
        deleteMessage.textContent = "";
        deleteMessage.className = "message";
    });

    // Confirm account deletion
    confirmDeleteButton.addEventListener("click", async () => {
        const password = deletePassword.value;

        if (!password) {
            deleteMessage.textContent = "Please enter your password.";
            deleteMessage.className = "message error";
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to permanently delete your account?"
        );

        if (!confirmed) {
            return;
        }

        confirmDeleteButton.disabled = true;
        cancelDeleteButton.disabled = true;
        confirmDeleteButton.textContent = "Deleting...";

        try {
            const response = await fetch("/api/account", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({ password })
            });

            const result = await response.json();

            if (!response.ok) {
                deleteMessage.textContent =
                    result.message || "Account deletion failed.";

                deleteMessage.className = "message error";
                return;
            }

            deleteMessage.textContent = "Account deleted successfully!";
            deleteMessage.className = "message success";

            window.location.replace("/");

        } catch (error) {
            console.error("Account deletion error:", error);

            deleteMessage.textContent =
                "Unable to connect to the server.";

            deleteMessage.className = "message error";

        } finally {
            confirmDeleteButton.disabled = false;
            cancelDeleteButton.disabled = false;
            confirmDeleteButton.textContent = "Confirm Deletion";
        }
    });
}
