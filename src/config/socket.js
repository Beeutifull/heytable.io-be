const { Server } = require('socket.io');
const env = require('./env');
const logger = require('../utils/logger');

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.urls.frontend,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Prijava na sobu restorana (za dashboard/konobare)
    socket.on('join:restaurant', (restaurantId) => {
      socket.join(`restaurant:${restaurantId}`);
      logger.info(`Socket ${socket.id} joined restaurant:${restaurantId}`);
    });

    // Prijava na sobu narudžbine (za goste - praćenje statusa)
    socket.on('join:order', (orderId) => {
      socket.join(`order:${orderId}`);
      logger.info(`Socket ${socket.id} joined order:${orderId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initializeSocket;
