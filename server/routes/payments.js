const express = require('express');
const router = express.Router();
const {
  createPayment,
  getPaymentById,
  getPaymentsByUserId,
  getPaymentsByBookingId,
  updatePaymentStatus,
  paymentWebhook
} = require('../controllers/payment.controller');

// POST /api/payments - Create a new payment
router.post('/', createPayment);

// POST /api/payments/webhook - Payment gateway webhook
router.post('/webhook', paymentWebhook);

// GET /api/payments/user/:userId - Get payments by user ID
router.get('/user/:userId', getPaymentsByUserId);

// GET /api/payments/booking/:bookingId - Get payments by booking ID
router.get('/booking/:bookingId', getPaymentsByBookingId);

// GET /api/payments/:id - Get payment by ID (must be last)
router.get('/:id', getPaymentById);

// PATCH /api/payments/:id - Update payment status
router.patch('/:id', updatePaymentStatus);

module.exports = router;
