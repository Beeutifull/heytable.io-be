require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,

  database: {
    url: process.env.DATABASE_URL
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },

  openai: {
    apiKey: process.env.OPENAI_API_KEY
  },

  resend: {
    apiKey: process.env.RESEND_API_KEY
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  },

  email: {
    from: process.env.EMAIL_FROM || 'HeyTable <noreply@heytable.io>'
  },

  urls: {
    frontend: process.env.FRONTEND_URL || 'http://localhost:5173',
    app: process.env.APP_URL || 'http://localhost:3000'
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 5
  },

  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',

  // Cookie konfiguracija - razlicita za dev i prod
  cookie: {
    name: 'heytable_token',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dana
    get options() {
      const isProd = process.env.NODE_ENV === 'production';
      return {
        httpOnly: true,
        secure: isProd, // HTTPS samo u produkciji
        sameSite: isProd ? 'strict' : 'lax', // lax za cross-port lokalno
        path: '/'
      };
    }
  }
};

// Validacija obaveznih varijabli
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

module.exports = env;
