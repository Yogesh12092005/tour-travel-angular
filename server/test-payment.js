// Test script to create a sample payment record
// Run this script to test the payment collection creation

const mongoose = require('mongoose');
const Payment = require('./models/Payment');
require('dotenv').config();

const testPayment = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tour-travel', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Create a sample payment
    const samplePayment = new Payment({
      bookingId: new mongoose.Types.ObjectId(), // Dummy booking ID
      userId: new mongoose.Types.ObjectId(),    // Dummy user ID
      packageId: new mongoose.Types.ObjectId(),  // Dummy package ID
      paymentMode: 'UPI',
      baseAmount: 5000,
      gstAmount: 900,
      totalAmount: 5900,
      paymentStatus: 'Success'
    });

    // Save the payment
    const savedPayment = await samplePayment.save();
    console.log('Sample payment created successfully:', savedPayment);

    // Close the connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');

  } catch (error) {
    console.error('Error creating test payment:', error.message);
    process.exit(1);
  }
};

// Run the test
testPayment();
