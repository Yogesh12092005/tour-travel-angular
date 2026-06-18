const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const bookingController = require('../controllers/booking.controller');
const auth = require('../middleware/auth');

// @route   GET /api/bookings
// @desc    Get all bookings for a user
// @access  Private
router.get('/', auth, bookingController.getBookings);

// @route   GET /api/bookings/me
// @desc    Get current user's bookings
// @access  Private
router.get('/me', auth, bookingController.getMyBookings);

// @route   GET /api/bookings/:id
// @desc    Get single booking by ID
// @access  Private
router.get('/:id', auth, bookingController.getBookingById);

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post(
  '/',
  [
    auth,
    check('packageId', 'Package ID is required').not().isEmpty().isMongoId(),
    check('travelers', 'Number of travelers is required and must be positive').isInt({ min: 1 }),
    check('travelDate', 'Travel date is required').isISO8601().toDate(),
    check('contactInfo.name', 'Contact name is required').not().isEmpty().trim(),
    check('contactInfo.email', 'Contact email is required').isEmail().normalizeEmail(),
    check('contactInfo.phone', 'Contact phone is required').not().isEmpty().trim()
  ],
  bookingController.createBooking
);

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status
// @access  Private
router.put(
  '/:id/status',
  [
    auth,
    check('status', 'Status is required').isIn(['pending', 'confirmed', 'cancelled', 'completed'])
  ],
  bookingController.updateBookingStatus
);

// @route   DELETE /api/bookings/:id
// @desc    Cancel a booking
// @access  Private
router.delete('/:id', auth, bookingController.cancelBooking);

module.exports = router;
