const express     = require('express');
const cors        = require('cors');
const helmet      = require('helmet');
const morgan      = require('morgan');
const rateLimit   = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const cookieParser  = require('cookie-parser');
const path        = require('path');
require('dotenv').config();

const connectDB      = require('./config/db');
const errorHandler   = require('./middleware/errorHandler');

// Routes
const authRoutes       = require('./routes/auth');
const contactRoutes    = require('./routes/contact');
const blogRoutes       = require('./routes/blog');
const courseRoutes     = require('./routes/courses');
const newsletterRoutes = require('./routes/newsletter');
const adminRoutes      = require('./routes/admin');

// Connect to MongoDB
connectDB();

const app = express();

/* =============================================
   GLOBAL MIDDLEWARE
   ============================================= */

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS — allow frontend origin
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
  methods: ['GET','POST','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

// Rate limiter — 100 requests per 15 mins per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { status: 'error', message: 'Too many requests. Please try again in 15 minutes.' },
});
app.use('/api', limiter);

// Stricter limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { status: 'error', message: 'Too many login attempts. Please try again in 15 minutes.' },
});
app.use('/api/auth/login',    authLimiter);
app.use('/api/auth/register', authLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// NoSQL injection protection
app.use(mongoSanitize());

// Logging (dev only)
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Serve static files from frontend (for production)
app.use(express.static(path.join(__dirname, '../')));

/* =============================================
   API ROUTES
   ============================================= */
app.use('/api/auth',       authRoutes);
app.use('/api/contact',    contactRoutes);
app.use('/api/blog',       blogRoutes);
app.use('/api/courses',    courseRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/admin',      adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Mishpahhah Nexus API is running.', env: process.env.NODE_ENV });
});

// Catch-all: serve frontend index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

/* =============================================
   GLOBAL ERROR HANDLER
   ============================================= */
app.use(errorHandler);

/* =============================================
   START SERVER
   ============================================= */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Mishpahhah Nexus API running on port ${PORT} [${process.env.NODE_ENV}]`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err.message);
  process.exit(1);
});
