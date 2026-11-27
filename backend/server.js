require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { networkMonitorMiddleware } = require('./middleware/networkMonitorMiddleware');
const { apiRateLimiter } = require('./middleware/rateLimiter');
const { errorHandler } = require('./middleware/errorHandler');
const { connectDB } = require('./database/db');

const authRoutes = require('./routes/authRoutes');
const accountRoutes = require('./routes/accountRoutes');
const transferRoutes = require('./routes/transferRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const dfaRoutes = require('./routes/dfaRoutes');
const networkRoutes = require('./routes/networkRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;
const allowedCorsOrigins = new Set([
  ...(process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  'https://giri-26.github.io',
  'https://banking-application-app.onrender.com',
  'http://localhost:5173',
]);

// Security HTTP headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedCorsOrigins.has(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser & rate limiter
app.use(express.json({ limit: '100kb' }));
app.use('/api', apiRateLimiter);

// Network Communication Monitor middleware
app.use(networkMonitorMiddleware);

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'Online Banking API (MongoDB Atlas + DFA)',
    database: 'MongoDB',
    timestamp: new Date().toISOString(),
  });
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dfa', dfaRoutes);
app.use('/api/network', networkRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use(errorHandler);

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => console.log(`Online Banking API running on http://localhost:${PORT}`));
  }).catch((error) => {
    console.error('Could not connect to MongoDB. Check MONGODB_URI and Atlas network access:', error.message);
    process.exit(1);
  });
}

module.exports = app;
