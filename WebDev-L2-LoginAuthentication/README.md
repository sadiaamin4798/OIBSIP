# SecureAuth – Login Authentication System

A full-stack user authentication web application developed as part of the **Oasis Infobyte Web Development Internship (OIBSIP)**.

SecureAuth provides a clean, modern dark interface with secure registration, login, session management, a protected dashboard, and account deletion.

## Features

- User registration with input validation
- Secure password hashing using bcrypt
- User login and authentication
- Session-based authentication
- Protected user dashboard
- Logout functionality
- Account deletion with password confirmation
- Responsive dark-themed user interface

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- Express Session
- bcrypt
- dotenv

## Project Structure

```text
WebDev-L2-LoginAuthentication/
│
├── data/
│   └── users.json
│
├── public/
│   ├── index.html
│   ├── register.html
│   ├── script.js
│   └── style.css
│
├── screenshots/
│   ├── login_page.png
│   ├── register_page.png
│   ├── dashboard_page.png
│   └── delete_account.png
│
├── views/
│   └── dashboard.html
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Screenshots

### 1. Login Page

![Login Page](screenshots/login_page.png)

### 2. Registration Page

![Registration Page](screenshots/register_page.png)

### 3. User Dashboard

![Dashboard Page](screenshots/dashboard_page.png)

### 4. Delete Account Section

![Delete Account](screenshots/delete_account.png)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sadiaamin4798/OIBSIP.git
```

### 2. Navigate to the Project Folder

```bash
cd OIBSIP/WebDev-L2-LoginAuthentication
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
SESSION_SECRET=your_random_secret_here
PORT=3000
```

Replace the placeholder with a secure random secret.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Open the Application

Visit:

`http://localhost:3000`

## Security Notes

- Passwords are hashed using bcrypt before storage.
- Session cookies use HTTP-only settings.
- Environment variables and local user data are excluded from Git using `.gitignore`.

**Note:** This is an educational project. A production deployment should use a persistent database and session store, HTTPS, and additional security protections.

## Internship Details

- **Organization:** Oasis Infobyte
- **Program:** Web Development Internship
- **Project:** Login Authentication System
- **Level:** 2