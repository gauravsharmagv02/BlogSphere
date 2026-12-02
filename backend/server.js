const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  console.error('Configuration error: JWT_SECRET environment variable is required in production');
  process.exit(1);
}

app.set('trust proxy', 1);

// Dynamic CORS configuration: strict CLIENT_URL (and optional project-scoped Vercel previews) in production; localhost/LAN allowed in dev
const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');
const clientUrls = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(normalizeOrigin).filter(Boolean)
  : (isProduction ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173']);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const vercelProjectSlug = process.env.VERCEL_PROJECT_SLUG
  ? process.env.VERCEL_PROJECT_SLUG.trim().toLowerCase()
  : '';
const vercelTeamSlug = process.env.VERCEL_TEAM_SLUG
  ? process.env.VERCEL_TEAM_SLUG.trim().toLowerCase()
  : '';

// Restrict Vercel preview URLs strictly to the configured project/team rather than allowing all *.vercel.app origins
const vercelPreviewPattern = vercelProjectSlug
  ? vercelTeamSlug
    ? new RegExp(`^https://${escapeRegex(vercelProjectSlug)}(-[a-z0-9-]+)?-${escapeRegex(vercelTeamSlug)}\\.vercel\\.app$`)
    : new RegExp(`^https://${escapeRegex(vercelProjectSlug)}(-[a-z0-9-]+)?\\.vercel\\.app$`)
  : null;

const isOriginAllowed = (origin) => {
  if (!origin) return true;

  const normalizedOrigin = normalizeOrigin(origin);
  if (clientUrls.includes(normalizedOrigin)) {
    return true;
  }

  if (vercelPreviewPattern && vercelPreviewPattern.test(normalizedOrigin)) {
    return true;
  }

  if (!isProduction) {
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin);
    const isLanIp = /^http:\/\/(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(normalizedOrigin);
    return isLocalhost || isLanIp;
  }

  return false;
};

app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS Policy: Origin ${origin} not allowed`), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health-check endpoint
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));

// Root Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to BlogSphere API' });
});

// Centralized Error Handling Middleware
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Not Found - ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: isProduction ? null : err.stack
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BlogSphere backend server running on http://0.0.0.0:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer, isOriginAllowed };
