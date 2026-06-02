# 📝 Notes Management System

A full-stack **Notes Management System** built with React, Node.js/Express, and MongoDB.

---

## ✨ Features

- 🔐 **Authentication** — Register & login with JWT (7-day token, bcrypt hashed passwords)
- 📋 **Create Notes** — Add notes with title and content via modal
- ✏️ **Edit Notes** — Click any card or the Edit button to update
- 🗑️ **Delete Notes** — Confirm dialog before deletion
- 🔍 **Search** — Live search across title and content
- 📊 **Dashboard Stats** — Total notes, today's notes, search result count
- 🎨 **Colorful Cards** — 6 rotating card colors
- 📱 **Responsive** — Mobile, tablet, and desktop layouts
- 🔒 **Protected Routes** — Redirect to login if not authenticated
- 👤 **Guest Routes** — Redirect to dashboard if already logged in
- 🍞 **Toast Notifications** — Success/error feedback
- 🌟 **Password Strength Meter** — Visual indicator on register

---

## 🛠 Tech Stack

| Layer     | Technology                                        |
|-----------|---------------------------------------------------|
| Frontend  | React 19, Vite, Tailwind CSS v4, React Router v7  |
| Backend   | Node.js, Express 5, JWT (7d expiry), bcryptjs     |
| Database  | MongoDB via Mongoose (local or Atlas)             |

---

## 📁 Project Structure

```
6/
├── backend/
│   ├── middleware/authMiddleware.js   # Bearer JWT verification
│   ├── models/
│   │   ├── User.js                   # User schema (unique email)
│   │   └── Note.js                   # Note schema (ObjectId userId ref)
│   ├── routes/
│   │   ├── auth.routes.js            # Register + Login
│   │   └── notes.routes.js           # CRUD with ownership checks
│   ├── .env
│   └── server.js
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx             # Split layout, show/hide password
    │   │   ├── Register.jsx          # Password strength meter
    │   │   └── Dashboard.jsx         # Sidebar, search, modal, cards
    │   ├── api.js                    # Axios + Bearer token interceptor
    │   ├── App.jsx                   # Protected + Guest route guards
    │   └── index.css                 # Tailwind + custom animations
    └── index.html                    # Emoji favicon, proper title
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) v18+
- MongoDB running locally on port `27017`
  - Install: https://www.mongodb.com/try/download/community
  - Or open **MongoDB Compass** and connect to `mongodb://127.0.0.1:27017`

---

## 🚀 Getting Started

### 1. Start MongoDB

```bash
net start MongoDB
```
Or open **MongoDB Compass** → connect to `mongodb://127.0.0.1:27017`

---

### 2. Backend

```bash
cd backend
npm install
npm run dev
```

Runs at: `http://localhost:5000`

`.env` (already configured):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/notesDB
JWT_SECRET=supersecretkey123
```

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at: `http://localhost:5173`

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint             | Description        | Auth |
|--------|----------------------|--------------------|------|
| POST   | `/api/auth/register` | Register new user  | ❌   |
| POST   | `/api/auth/login`    | Login, returns JWT | ❌   |

### Notes (all require `Authorization: Bearer <token>`)
| Method | Endpoint         | Description              |
|--------|------------------|--------------------------|
| GET    | `/api/notes`     | Get all notes (newest first) |
| POST   | `/api/notes`     | Create note              |
| PUT    | `/api/notes/:id` | Update note (owner only) |
| DELETE | `/api/notes/:id` | Delete note (owner only) |

---

## 🗄️ MongoDB Compass

After running the app, open Compass and navigate to:
- Database: `notesDB`
- Collections: `users`, `notes`
