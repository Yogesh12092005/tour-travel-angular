const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// Create a new payment record
const createPayment = async (req, res) => {
  try {
    const {
      bookingId,
      userId,
      packageId,
      paymentMode,
      baseAmount,
      gstAmount,
      totalAmount,
      paymentStatus = 'Success'
    } = req.body;

    // Validate required fields
    if (!bookingId || !userId || !packageId || !paymentMode || !baseAmount || !gstAmount || !totalAmount) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    // Validate payment mode
    const validPaymentModes = ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'];
    if (!validPaymentModes.includes(paymentMode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment mode'
      });
    }

    // Validate payment status
    const validPaymentStatuses = ['Success', 'Failed', 'Pending'];
    if (!validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status'
      });
    }

    // Check if booking exists (skip for academic project dummy ObjectIds)
    // For academic project, we'll accept any valid ObjectId format without checking actual booking
    if (bookingId && bookingId.match(/^[0-9a-fA-F]{24}$/)) {
      console.log('Using dummy ObjectId for academic project:', bookingId);
      // Skip actual booking validation for academic project
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format'
      });
    }

    // Create new payment
    const payment = new Payment({
      bookingId,
      userId,
      packageId,
      paymentMode,
      baseAmount,
      gstAmount,
      totalAmount,
      paymentStatus,
      transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    });

    const savedPayment = await payment.save();

    console.log(`Payment created successfully: ${savedPayment._id}`);

    // Update booking payment status when payment is successful
    if (paymentStatus === 'Success' && bookingId) {
      try {
        await Booking.findByIdAndUpdate(
          bookingId,
          { 
            paymentStatus: 'paid',
            status: 'confirmed',
            updatedAt: new Date()
          },
          { new: true }
        );
        console.log(`Booking payment status updated to 'paid' for booking: ${bookingId}`);
      } catch (bookingUpdateError) {
        console.error('Error updating booking payment status:', bookingUpdateError.message);
        // Don't fail the payment request if booking update fails
        // Log the error but continue with payment creation
      }
    }

    res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      data: savedPayment
    });

  } catch (error) {
    console.error('Error creating payment:', error.message);
    
    // Handle duplicate transaction ID error
    if (error.code === 11000 && error.keyPattern?.transactionId) {
      return res.status(500).json({
        success: false,
        message: 'Transaction ID generation conflict. Please try again.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error while creating payment',
      error: error.message
    });
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const payment = await Payment.findById(id)
      .populate('bookingId')
      .populate('userId', 'name email')
      .populate('packageId', 'packageName price');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });

  } catch (error) {
    console.error('Error fetching payment:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching payment',
      error: error.message
    });
  }
};

// Get payments by user ID
const getPaymentsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const payments = await Payment.find({ userId })
      .populate('bookingId')
      .populate('packageId', 'packageName price')
      .sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      data: payments
    });

  } catch (error) {
    console.error('Error fetching user payments:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching user payments',
      error: error.message
    });
  }
};

// Update payment status
const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!['Success', 'Failed', 'Pending'].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status'
      });
    }

    const payment = await Payment.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true, runValidators: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    console.log(`Payment status updated: ${payment._id} -> ${paymentStatus}`);

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully',
      data: payment
    });

  } catch (error) {
    console.error('Error updating payment status:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating payment status',
      error: error.message
    });
  }
};

// Get payments by booking ID
const getPaymentsByBookingId = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const payments = await Payment.find({ bookingId })
      .sort({ paymentDate: -1 });

    res.status(200).json({
      success: true,
      data: payments
    });

  } catch (error) {
    console.error('Error fetching payments by booking ID:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching payments',
      error: error.message
    });
  }
};

// Payment webhook endpoint (simulates payment gateway callback)
const paymentWebhook = async (req, res) => {
  try {
    const { transaction_id, status, booking_id } = req.body;

    console.log('Payment webhook received:', { transaction_id, status, booking_id });

    if (!transaction_id || !status || !booking_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing required webhook parameters'
      });
    }

    // Find the payment record
    const payment = await Payment.findOne({ transactionId: transaction_id });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Update payment status based on gateway response
    const newPaymentStatus = status === 'success' ? 'Success' : 'Failed';
    await Payment.findByIdAndUpdate(
      payment._id,
      { 
        paymentStatus: newPaymentStatus,
        updatedAt: new Date()
      },
      { new: true }
    );

    // Update booking payment status
    const newBookingPaymentStatus = status === 'success' ? 'paid' : 'pending';
    const newBookingStatus = status === 'success' ? 'confirmed' : 'pending';

    await Booking.findByIdAndUpdate(
      booking_id,
      { 
        paymentStatus: newBookingPaymentStatus,
        status: newBookingStatus,
        updatedAt: new Date()
      },
      { new: true }
    );

    console.log(`Payment webhook processed: Payment ${newPaymentStatus}, Booking ${newBookingPaymentStatus}`);

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });

  } catch (error) {
    console.error('Error processing payment webhook:', error.message);
    res.status(500).json({
      success: false,
      message: 'Internal server error while processing webhook',
      error: error.message
    });
  }
};

module.exports = {
  createPayment,
  getPaymentById,
  getPaymentsByUserId,
  getPaymentsByBookingId,
  updatePaymentStatus,
  paymentWebhook
};
