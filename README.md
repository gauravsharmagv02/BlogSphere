# BlogSphere - Full-Stack MERN Blog Application

**BlogSphere** is a modern, production-grade publishing platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js). It features JWT authentication, role-based backend authorization for post ownership, a responsive Tailwind CSS interface, and full CRUD operations.

---

## 🌟 Features

- **Authentication & Security**
  - User Registration & Login with `bcryptjs` password hashing
  - JWT (JSON Web Token) authentication with persistent login session
  - Protected API routes and React protected route components
  - Centralized Axios instance with request/response interceptors

- **Authorization & Ownership Guard**
  - **Backend-Enforced Authorization**: Users can only update or delete their own posts
  - Returns `403 Forbidden` if another user attempts unauthorized CRUD actions via API

- **Blog Management (CRUD)**
  - Create, view, update, and delete blog posts
  - Automatic timestamps (`createdAt`, `updatedAt`)
  - Author details population (`name`, `email`)
  - Real-time search filter across titles, content, and author names

- **User Dashboard & Profile**
  - "My Blogs" dashboard filtering user-owned posts
  - User profile page displaying statistics and join date

- **Responsive & Modern UI**
  - Styled with Tailwind CSS, custom dark mode, and smooth glassmorphism accents
  - Responsive navigation with mobile hamburger drawer menu
  - Custom modals for destructive action confirmation
  - Custom loading spinners, empty states, and 404 pages

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js 18 (Vite)
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Context API (`AuthContext`)
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: MongoDB & Mongoose ORM
- **Authentication**: JSON Web Token (`jsonwebtoken`) & `bcryptjs`
- **Configuration & Utilities**: `dotenv`, `cors`

---

## 📁 Project Structure

```text
blog-application/
│
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection logic (with memory server fallback)
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, Me endpoints
│   │   └── blogController.js   # Blog CRUD & ownership authorization logic
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT authentication middleware
│   ├── models/
│   │   ├── User.js             # Mongoose User model
│   │   └── Blog.js             # Mongoose Blog model (referencing User)
│   ├── routes/
│   │   ├── authRoutes.js       # Auth API routes
│   │   └── blogRoutes.js       # Blog API routes
│   ├── server.js               # Main Express app & server entry
│   ├── .env.example            # Environment variables template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, BlogCard, Modal, etc.)
│   │   ├── pages/              # App pages (Login, Register, BlogList, BlogDetails, etc.)
│   │   ├── context/            # AuthContext provider
│   │   ├── services/           # Axios instance configuration
│   │   ├── routes/             # AppRoutes & ProtectedRoute definition
│   │   ├── hooks/              # Custom useAuth hook
│   │   ├── App.jsx             # Main React component
│   │   ├── main.jsx            # React root renderer
│   │   └── index.css           # Tailwind base styles
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

---

## 🔑 Environment Variables

Create a `.env` file in the `backend/` directory using `.env.example` as a template:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere
JWT_SECRET=blogsphere_super_secret_jwt_key_2026
CLIENT_URL=http://localhost:5173
```

---

## 🚀 Running the Application

### 1. Backend Setup

```bash
cd blog-application/backend
npm install
npm run dev
```

The backend server will run on `http://localhost:5000`.

### 2. Frontend Setup

In a new terminal window:

```bash
cd blog-application/frontend
npm install
npm run dev
```

The React application will run on `http://localhost:5173`.

---

## 📡 API Endpoints

### Auth Routes (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Login user & return JWT |
| `GET` | `/api/auth/me` | Protected | Get authenticated user info |

### Blog Routes (`/api/blogs`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/blogs` | Protected | Create a new blog post |
| `GET` | `/api/blogs` | Protected | Get all blogs (newest first) |
| `GET` | `/api/blogs/:id` | Protected | Get single blog by ID |
| `PUT` | `/api/blogs/:id` | Protected (Owner Only) | Update own blog post |
| `DELETE` | `/api/blogs/:id` | Protected (Owner Only) | Delete own blog post |

---

## 🛡️ Authorization Rules

- **Reading Blogs**: Any authenticated user can read all blogs.
- **Creating Blogs**: Any authenticated user can publish blogs.
- **Updating / Deleting Blogs**: **Owner Only**.
  - The backend extracts `req.user.id` from the verified JWT and compares it against `blog.author`.
  - If a user tries to modify or delete another user's blog, the API responds with:
    ```json
    {
      "success": false,
      "message": "You are not authorized to update this blog"
    }
    ```
    Status: `403 Forbidden`.

---

## 🧪 Testing Authorization (User A vs User B)

To verify backend ownership protection:

1. **User A**:
   - Register account (e.g. `alice@example.com`)
   - Login and create Blog A ("Alice's Article").
2. **User B**:
   - Register account (e.g. `bob@example.com`)
   - Login and send `PUT /api/blogs/<Blog_A_ID>` or `DELETE /api/blogs/<Blog_A_ID>`.
   - **Expected Result**: Backend rejects request with `403 Forbidden`. Blog A remains intact.
3. **User A**:
   - Send `PUT` or `DELETE` for Blog A.
   - **Expected Result**: Backend completes action with `200 OK`.
