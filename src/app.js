const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimit');
const logger = require('./utils/logger');

const app = express();

// Trust proxy (required for rate limiting behind Traefik/Coolify)
if (env.isProd) {
  app.set('trust proxy', 1);
}

// Security middleware
app.use(helmet());
app.use(cookieParser());
app.use(
  cors({
    origin(origin, callback) {
      // Dozvoli sve lokalne portove u development modu
      if (!origin || env.isDev || origin.startsWith('http://localhost')) {
        callback(null, true);
      } else if (origin === env.urls.frontend) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  })
);

// Rate limiting
app.use(generalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Routes
const routes = require('./routes');
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;
