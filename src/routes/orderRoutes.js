const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { orderStatusSchema, orderQuerySchema } = require('../validators/orderValidator');

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

// Orders
router.get('/', validate(orderQuerySchema), orderController.getAll);
router.patch('/:id/status', validate(orderStatusSchema), orderController.updateStatus);

// Waiter calls
router.get('/waiter-calls', orderController.getWaiterCalls);
router.patch('/waiter-calls/:id/acknowledge', orderController.acknowledgeCall);

module.exports = router;
