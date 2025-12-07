const http = require('http');
const app = require('./app');
const env = require('./config/env');
const initializeSocket = require('./config/socket');
const logger = require('./utils/logger');
const prisma = require('./config/database');

const server = http.createServer(app);

// Initialize Socket.io
const io = initializeSocket(server);

// Dodaj io na app za korišćenje u kontrolerima
app.set('io', io);

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down gracefully...');

  server.close(async () => {
    logger.info('HTTP server closed');
    await prisma.$disconnect();
    logger.info('Database connection closed');
    process.exit(0);
  });

  // Forsiraj shutdown nakon 10 sekundi
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
server.listen(env.port, () => {
  logger.info(`Server running on port ${env.port} in ${env.nodeEnv} mode`);
});

module.exports = server;
