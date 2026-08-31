# TaskPlanet - Mini Social Post Application

A Full-Stack Mini Social Post Web Application built strictly according to the **3W Full Stack Internship Assignment** requirements and inspired by the **TaskPlanet Social Feed**.

---

## 📋 Features Checklist (Strict PDF Compliance)

| Feature | PDF Requirement | Implementation Status |
| :--- | :--- | :--- |
| **Account Creation** | Simple signup & login with email & password; user details stored in MongoDB | ✅ Implemented (Bcrypt hashing + JWT authentication) |
| **Create Post** | Post text, image, or both. Neither field is individually mandatory | ✅ Implemented (Supports file uploads via Multer + image URLs + text) |
| **Public Feed** | Visible to all users; shows username, content, likes & comments count | ✅ Implemented (Includes pagination, loading skeletons & refresh) |
| **Like Post** | Users can like/unlike any post; saves usernames of people who liked | ✅ Implemented (Instant optimistic UI updates + Likes dialog) |
| **Comment on Post** | Users can comment on any post; saves usernames, text & timestamps | ✅ Implemented (Instant optimistic updates + author delete option) |
| **Database Rule** | **Strictly 2 collections** (`users` & `posts`) | ✅ Implemented (Likes & comments embedded inside post schema) |
| **Styling Stack** | Material UI (MUI) & Basic CSS (❌ **No TailwindCSS**) | ✅ Implemented (MUI components + custom CSS theme, 0% Tailwind) |
| **Architecture** | Separate `frontend/` and `backend/` directories | ✅ Implemented |
| **Deployment Ready** | Vercel/Netlify (Frontend), Render (Backend), MongoDB Atlas (DB) | ✅ Configured (`vercel.json`, `netlify.toml`, production configs) |

---

## 🏗️ Technical Architecture

### 1. Database Schema (Strictly 2 Collections)

#### Collection 1: `users`
```javascript
{
  _id: ObjectId,
  name: String,       // Required, trimmed
  email: String,      // Required, unique, lowercase, regex-validated
  password: String,   // Required, hashed with bcrypt (salt 10)
  createdAt: Date,
  updatedAt: Date
}
```

#### Collection 2: `posts`
```javascript
{
  _id: ObjectId,
  user: ObjectId,     // Ref: 'User'
  username: String,   // Denormalized username for fast feed rendering
  text: String,       // Post text content (optional if image present)
  image: String,      // URL or upload path (optional if text present)
  likes: [            // Embedded subdocument array
    {
      userId: ObjectId,
      username: String,
      createdAt: Date
    }
  ],
  comments: [         // Embedded subdocument array
    {
      _id: ObjectId,
      userId: ObjectId,
      username: String,
      text: String,
      createdAt: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

---

## 💻 Tech Stack

- **Frontend**:
  - **React 18** (Vite build tool)
  - **Material UI (MUI v6)** (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`)
  - **Axios** (Centralized API client with JWT interceptor)
  - **React Router DOM v6** (Client-side SPA routing)
  - ❌ **No TailwindCSS used**.
- **Backend**:
  - **Node.js** & **Express 5**
  - **MongoDB** & **Mongoose ORM**
  - **JSON Web Tokens (JWT)** for secure stateless authentication
  - **Bcryptjs** for password hashing
  - **Multer** for multipart image file uploads
  - **CORS** & **Morgan** for middleware logging
- **Testing**:
  - Automated integration test suite covering Auth, Posts, Likes, Comments, and Permissions (`npm test`).

---

## 📁 Project Directory Structure

```text
taskplanet/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection handler
│   ├── controllers/
│   │   ├── authController.js     # Signup, Login, and Me logic
│   │   └── postController.js     # Posts, Feed, Likes, and Comments logic
│   ├── middleware/
│   │   ├── auth.js               # JWT Bearer token authentication guard
│   │   └── upload.js             # Multer image upload & file validation
│   ├── models/
│   │   ├── User.js               # User schema (users collection)
│   │   └── Post.js               # Post schema with embedded likes & comments
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth endpoints
│   │   └── postRoutes.js         # /api/posts endpoints
│   ├── test/
│   │   ├── auth.test.js          # Automated auth tests (8 test cases)
│   │   ├── posts.test.js         # Automated posts & interaction tests (13 test cases)
│   │   └── run-all.js            # Unified backend test runner
│   ├── uploads/                  # Uploaded post images
│   ├── .env.example              # Environment variables template
│   ├── package.json              # Backend dependencies & scripts
│   └── server.js                 # Express application entry point
│
├── frontend/
│   ├── public/                   # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── CreatePostCard.jsx # Post creation form (text, upload, URL)
│   │   │   ├── PostCard.jsx       # Feed post card with instant likes & comments
│   │   │   ├── LikesDialog.jsx    # Modal listing users who liked the post
│   │   │   ├── Navbar.jsx         # TaskPlanet branded header & profile menu
│   │   │   └── ProtectedRoute.jsx # Route authentication guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # React Context for auth state & JWT
│   │   ├── pages/
│   │   │   ├── FeedPage.jsx       # Public feed page with pagination & refresh
│   │   │   ├── LoginPage.jsx      # Login page with demo button & validation
│   │   │   └── SignupPage.jsx     # Signup page with password checks
│   │   ├── services/
│   │   │   └── api.js             # Axios instance with auth interceptor
│   │   ├── theme/
│   │   │   └── theme.js           # Material UI theme inspired by TaskPlanet
│   │   ├── utils/
│   │   │   └── dateUtils.js       # Relative time formatting helper
│   │   ├── App.jsx                # Router & App component
│   │   ├── index.css              # Custom base CSS & scrollbars
│   │   └── main.jsx               # React entry DOM root
│   ├── index.html                 # HTML template with Google Fonts (Roboto)
│   ├── netlify.toml               # Netlify deployment redirect config
│   ├── package.json               # Frontend dependencies & scripts
│   ├── vercel.json                # Vercel deployment rewrite config
│   └── vite.config.js             # Vite configuration with API proxy
│
├── .gitignore
├── package.json                   # Root workspace scripts
└── README.md                      # Comprehensive documentation & guide
```

---

## 🚀 Local Setup & Development

### 1. Prerequisites
- **Node.js**: v18 or higher (v22.x recommended)
- **MongoDB**: Local MongoDB server or MongoDB Atlas connection string.

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Start backend development server
npm run dev
```
Backend will start on `http://localhost:5000`.

### 3. Frontend Setup
```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Frontend will start on `http://localhost:5173`.

---

## 🧪 Running Automated Tests

The backend includes a complete automated test suite with **21 test scenarios** covering:
- User signup, duplicate email prevention, validation errors.
- User login with password verification and JWT token issuance.
- Token-guarded route access and unauthenticated request blocking.
- Post creation with text-only, image-only, or both (rejecting empty posts).
- Public feed retrieval with pagination.
- Instant Like toggle and username recording.
- Comment addition with username and timestamp.
- Ownership-based post and comment deletion permissions.

```bash
# Run all backend tests
cd backend
npm test
```

---

## 🌐 Deployment Guide (Deliverables)

### 1. Database: MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and whitelist IP address (`0.0.0.0/0` for cloud deployment).
3. Copy your connection URI: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/taskplanet?retryWrites=true&w=majority`.

### 2. Backend: Render
1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repository.
2. Set:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add Environment Variables:
   - `PORT`: `5000`
   - `MONGODB_URI`: `<Your MongoDB Atlas Connection String>`
   - `JWT_SECRET`: `<Your Random Secret Key>`
   - `NODE_ENV`: `production`

### 3. Frontend: Vercel or Netlify
#### Deploying to Vercel:
1. Import repository on [Vercel](https://vercel.com).
2. Set:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL`: `https://<your-render-backend-url>.onrender.com/api`

---

## 🎯 Interview Explanation Cheat Sheet

When explaining this project in your interview:

1. **Why only 2 collections instead of 4?**
   - *Explanation*: In social media applications with standard scale, embedding `likes` and `comments` inside the `Post` document gives **\(O(1)\) read performance** when fetching the public feed. It eliminates expensive `$lookup` / JOIN operations across separate collections.
2. **How does instant liking and commenting work?**
   - *Explanation*: We used **Optimistic UI Updates**. When a user clicks the heart icon, the React state immediately updates the like count and toggles the heart color before the network request completes. If the server request fails, the state gracefully rolls back to the previous snapshot.
3. **How is authentication secured?**
   - *Explanation*: Passwords are encrypted using `bcryptjs` with a cost factor salt of 10 prior to database insertion. Authentication uses signed JSON Web Tokens (JWT) verified on protected endpoints via custom Express middleware (`protect`).
4. **How are images handled?**
   - *Explanation*: The system supports dual ingestion: users can upload local files (processed by `multer` and served statically from `/uploads`) or provide existing public image URLs.
5. **How is pagination handled?**
   - *Explanation*: The backend `GET /api/posts` accepts `page` and `limit` query parameters, executing `.skip((page - 1) * limit).limit(limit)` on MongoDB with an index on `{ createdAt: -1 }`. The frontend dynamically appends results when "Load More Posts" is clicked.
