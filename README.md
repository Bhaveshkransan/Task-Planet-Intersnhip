# TaskPlanet - Mini Social Post Web Application

Built by **Bhavesh Gangurde** for the **3W Full Stack Internship Assignment (Round 1)**.

A full-stack social media post application inspired by the **TaskPlanet Social Feed**, built using **React.js**, **Node.js**, **Express**, **MongoDB**, and **Material UI (MUI)** with custom CSS.

---

## 🌟 Live Demo & Links

- **GitHub Repository**: [https://github.com/Bhaveshkransan/Task-Planet-Intersnhip](https://github.com/Bhaveshkransan/Task-Planet-Intersnhip)
- **Backend API (Render)**: [https://task-planet-intersnhip.onrender.com](https://task-planet-intersnhip.onrender.com)
- **Database**: MongoDB Atlas Cloud Database (`cluster0.sp85puh.mongodb.net`)
- **Frontend App**: Deploying on Vercel

---

## 🚀 Features Implemented

### 1. User Authentication & Accounts
- User signup and login with email and password.
- Passwords securely hashed with `bcryptjs` before storage.
- Stateless session management using **JSON Web Tokens (JWT)**.
- Persistent login sessions with automatic profile restoration on app launch.

### 2. Post Creation (Flexible Ingestion)
- Create posts with **text only**, **images only**, or **both**.
- Dual image support: Upload local image files (`multipart/form-data` via Multer) or paste direct image URLs.
- Input validation preventing empty posts.

### 3. Public Feed & Pagination
- Public feed accessible to all users without mandatory login.
- Efficient pagination (`page` and `limit` query handling) with a **"Load More Posts"** button and live counter.
- Loading skeletons, refresh feed control, and clean empty states.

### 4. Interactive Likes & Comments (Instant Optimistic Updates)
- **Instant Like/Unlike**: Heart reaction and counter update immediately with optimistic UI updates.
- **Likes Details Modal**: Clicking on the likes count opens a dialog showing the full list of usernames and relative timestamps of people who liked the post.
- **Real-Time Comments**: Comments appear instantly with username, avatar, and timestamp.
- **Author Delete**: Users can delete their own posts and comments.

### 5. Mobile-First Responsive Design
- Designed specifically for phone and desktop viewports.
- Pinned **Mobile Bottom Navigation Bar** on phone screens matching the TaskPlanet app navigation (Feed, Create Post, Account).

---

## 🗄️ Database Architecture (Strictly 2 Collections)

Per assignment requirements, the database is architected with **exactly two collections** in MongoDB:

```text
┌─────────────────────────┐         ┌──────────────────────────────────────────────┐
│    users Collection     │         │               posts Collection               │
├─────────────────────────┤         ├──────────────────────────────────────────────┤
│ - _id: ObjectId         │         │ - _id: ObjectId                              │
│ - name: String          │ 1     * │ - user: ObjectId (ref: User)                 │
│ - email: String (unique)├────────►│ - username: String                           │
│ - password: String (hash│         │ - text: String (optional)                    │
│ - createdAt: Date       │         │ - image: String (optional)                   │
│ - updatedAt: Date       │         │ - likes: [ { userId, username, createdAt } ] │
└─────────────────────────┘         │ - comments: [ { userId, username, text... } ]│
                                    │ - createdAt: Date, updatedAt: Date           │
                                    └──────────────────────────────────────────────┘
```

By embedding `likes` and `comments` directly inside the `Post` document, read operations for the public feed execute in \(O(1)\) without needing multi-table joins.

---

## 💻 Tech Stack

- **Frontend**:
  - React 18 (Vite)
  - Material UI (MUI v6) + Custom CSS *(No TailwindCSS per instructions)*
  - Axios (with automatic JWT request interceptors)
  - React Router DOM v6 (SPA routing with v7 transition flags)
- **Backend**:
  - Node.js & Express 5
  - MongoDB & Mongoose ORM
  - JSON Web Tokens (`jsonwebtoken`)
  - Password Hashing (`bcryptjs`)
  - File Uploads (`multer`)
- **Database**: MongoDB Atlas Cloud Database

---

## 📁 Project Structure

```text
├── backend/
│   ├── config/db.js              # MongoDB Atlas connection
│   ├── controllers/              # Auth & Post business logic
│   ├── middleware/               # JWT auth guard & Multer image upload
│   ├── models/                   # User & Post schemas (2 collections)
│   ├── routes/                   # /api/auth & /api/posts endpoints
│   ├── test/                     # Automated integration test suites
│   ├── uploads/                  # Uploaded post image files
│   └── server.js                 # Express server
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, BottomNav, CreatePostCard, PostCard, LikesDialog
│   │   ├── context/              # AuthContext (user, token, session)
│   │   ├── pages/                # FeedPage, LoginPage, SignupPage
│   │   ├── services/             # Axios API client
│   │   ├── theme/                # TaskPlanet MUI Theme
│   │   ├── utils/                # Date formatting utilities
│   │   └── App.jsx               # Application router
│   ├── vercel.json               # Vercel deployment rewrite configuration
│   └── netlify.toml              # Netlify redirect configuration
│
├── package.json                  # Root runner scripts
└── README.md
```

---

## 🛠️ Local Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/Bhaveshkransan/Task-Planet-Intersnhip.git
cd Task-Planet-Intersnhip
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 4. Running Backend Tests
```bash
cd ../backend
npm test
```

---

## 👨‍💻 Author

- **Bhavesh Gangurde**
- GitHub: [@Bhaveshkransan](https://github.com/Bhaveshkransan)
- Project: 3W Full Stack Internship Assignment
