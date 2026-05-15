# Mishpahhah Nexus — Backend API

Node.js + Express + MongoDB REST API powering the full Mishpahhah Nexus platform.

---

## Project Structure

```
nexus-backend/
├── server.js              # Entry point
├── package.json
├── .env.example           # Copy to .env and fill values
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   ├── User.js
│   ├── Contact.js
│   ├── Post.js
│   ├── Course.js
│   ├── Enrollment.js
│   └── Newsletter.js
├── controllers/
│   ├── authController.js
│   ├── contactController.js
│   ├── blogController.js
│   ├── courseController.js
│   ├── newsletterController.js
│   └── adminController.js
├── routes/
│   ├── auth.js
│   ├── contact.js
│   ├── blog.js
│   ├── courses.js
│   ├── newsletter.js
│   └── admin.js
├── middleware/
│   ├── auth.js            # JWT protect + restrictTo
│   └── errorHandler.js
└── utils/
    ├── email.js           # Nodemailer + templates
    └── apiResponse.js     # Standardised responses
```

---

## API Endpoints

### Auth  `/api/auth`
| Method | Endpoint           | Access  | Description            |
|--------|--------------------|---------|------------------------|
| POST   | /register          | Public  | Create account         |
| POST   | /login             | Public  | Login, get JWT cookie  |
| POST   | /logout            | Public  | Clear JWT cookie       |
| GET    | /me                | Private | Get my profile         |
| PATCH  | /update-profile    | Private | Update profile info    |
| PATCH  | /change-password   | Private | Change password        |

### Contact  `/api/contact`
| Method | Endpoint | Access | Description              |
|--------|----------|--------|--------------------------|
| POST   | /        | Public | Submit contact form      |
| GET    | /        | Admin  | Get all messages         |
| GET    | /:id     | Admin  | Get single message       |
| PATCH  | /:id     | Admin  | Update status/notes      |
| DELETE | /:id     | Admin  | Delete message           |

### Blog  `/api/blog`
| Method | Endpoint        | Access         | Description             |
|--------|-----------------|----------------|-------------------------|
| GET    | /               | Public         | List published posts    |
| GET    | /slug/:slug     | Public         | Single post by slug     |
| GET    | /admin/all      | Admin/Mod      | All posts (any status)  |
| POST   | /               | Admin/Mod      | Create post             |
| PATCH  | /:id            | Admin/Mod      | Update post             |
| DELETE | /:id            | Admin          | Delete post             |

### Courses  `/api/courses`
| Method | Endpoint                | Access  | Description                |
|--------|-------------------------|---------|----------------------------|
| GET    | /                       | Public  | List open courses          |
| GET    | /slug/:slug             | Public  | Single course              |
| GET    | /my-enrollments         | Private | My enrolled courses        |
| POST   | /:id/enroll             | Private | Enroll in a course         |
| GET    | /admin/all              | Admin   | All courses                |
| GET    | /admin/enrollments      | Admin   | All enrollments            |
| POST   | /                       | Admin   | Create course              |
| PATCH  | /:id                    | Admin   | Update course              |
| DELETE | /:id                    | Admin   | Delete course              |
| PATCH  | /enrollments/:id        | Admin   | Update enrollment          |

### Newsletter  `/api/newsletter`
| Method | Endpoint    | Access | Description               |
|--------|-------------|--------|---------------------------|
| POST   | /subscribe  | Public | Subscribe email           |
| GET    | /unsubscribe| Public | Unsubscribe (query ?email)|
| GET    | /           | Admin  | All subscribers           |
| POST   | /broadcast  | Admin  | Send to all subscribers   |

### Admin  `/api/admin`
| Method | Endpoint      | Access | Description         |
|--------|---------------|--------|---------------------|
| GET    | /stats        | Admin  | Dashboard stats     |
| GET    | /users        | Admin  | All users           |
| PATCH  | /users/:id    | Admin  | Update user role    |
| DELETE | /users/:id    | Admin  | Delete user         |

---

## Local Setup

```bash
# 1. Clone / download the backend folder
cd nexus-backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI, email credentials, etc.

# 4. Run in development
npm run dev

# API will be available at http://localhost:5000
```

---

## Deploy to Render (Free)

1. Push your project to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory**: `nexus-backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. Add all your `.env` variables in the Render dashboard under "Environment"
6. Deploy — Render gives you a free `https://yourapp.onrender.com` URL

---

## Deploy to Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo
3. Add a MongoDB plugin (or use MongoDB Atlas and paste MONGO_URI)
4. Add environment variables in the Railway dashboard
5. Deploy — Railway auto-detects Node.js

---

## MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) → Create free cluster
2. Add a database user with read/write access
3. Whitelist IP: `0.0.0.0/0` (allow all — fine for production with auth)
4. Get your connection string and paste into `MONGO_URI` in `.env`

---

## Email Setup (Gmail)

1. Enable 2FA on your Gmail account
2. Go to Google Account → Security → App Passwords
3. Generate an App Password for "Mail"
4. Use that 16-character password as `EMAIL_PASS` in `.env`
5. Set `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=587`

---

## Connecting the Frontend

In your HTML files, replace the contact form submit with:

```javascript
// Contact form
const res = await fetch('https://your-api-url.onrender.com/api/contact', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ firstName, lastName, email, phone, interest, budget, message })
});
const data = await res.json();

// Newsletter subscribe
const res = await fetch('https://your-api-url.onrender.com/api/newsletter/subscribe', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email })
});

// User login
const res = await fetch('https://your-api-url.onrender.com/api/auth/login', {
  method: 'POST',
  credentials: 'include', // important for cookies
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
```

---

## First Admin Account

After deploying, register normally then manually update the user role in MongoDB Atlas:

```javascript
// In MongoDB Atlas Data Explorer or Compass:
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

---

## Security Features

- JWT authentication via httpOnly cookies
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100/15min global, 10/15min on auth)
- NoSQL injection protection (express-mongo-sanitize)
- Security headers (helmet)
- CORS restricted to your frontend domain
- Input validation via Mongoose schema validators
