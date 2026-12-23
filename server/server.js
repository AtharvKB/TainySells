require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const { ensureSeedData } = require('./seed/seedData');

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, ''))
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;

  // Also allow Vercel preview deployment URLs matching any *.vercel.app origin in CLIENT_URL
  return allowedOrigins.some((allowed) => {
    const match = allowed.match(/^https:\/\/([a-z0-9-]+)\.vercel\.app$/i);
    if (!match) return false;
    const previewRegex = new RegExp(`^https://${match[1]}-[a-z0-9-]+\\.vercel\\.app$`, 'i');
    return previewRegex.test(origin);
  });
};

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? String(origin).replace(/\/+$/, '') : '';
      if (isAllowedOrigin(normalizedOrigin)) {
        return callback(null, true);
      }
      console.warn(
        `CORS blocked origin: "${normalizedOrigin}" | Allowed CLIENT_URL: "${allowedOrigins.join(', ')}"`
      );
      const corsErr = new Error('Not allowed by CORS policy');
      corsErr.status = 403;
      return callback(corsErr);
    },
    credentials: true,
  })
);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down and try again shortly.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many password reset attempts. Please try again in 15 minutes.' },
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/reset-password', resetLimiter);

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'tainysells-api',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'tainysells-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/upload', uploadRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: status >= 500 ? 'Internal server error' : err.message,
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    const dbConnected = await connectDB();
    if (dbConnected) {
      await ensureSeedData();
    }
    app.listen(PORT, () => {
      console.log(`TainySells server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
