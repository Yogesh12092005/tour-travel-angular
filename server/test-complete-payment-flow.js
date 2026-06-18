// Complete test of payment status synchronization with webhook system
const http = require('http');

// Generate dummy ObjectId (exactly 24 hex characters)
function generateDummyObjectId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  let randomHex = '';
  for (let i = 0; i < 16; i++) {
    randomHex += Math.floor(Math.random() * 16).toString(16);
  }
  return (timestamp + randomHex).substring(0, 24);
}

// Test data
const packageId = '69a2e8a2ba13c71b2ab1df58'; // Real package ID

const bookingData = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '1234567890',
  subject: 'Test Booking - Complete Payment Flow',
  message: 'Test booking for complete payment flow verification',
  packageId: packageId,
  travelDate: '2025-12-15',
  travelers: 2,
  travelMethod: 'Flight',
  specialRequests: 'Window seat preferred',
  packageName: 'Surat–Saputara Hill Tour',
  packagePrice: 22999,
  basePrice: 45998,
  gstAmount: 8279,
  totalPrice: 54277
};

console.log('🚀 Testing Complete Payment Status Flow with Webhook System...');
console.log('📋 Step 1: Create booking');
console.log('📋 Step 2: Create payment');
console.log('📋 Step 3: Simulate payment gateway webhook');
console.log('📋 Step 4: Verify admin panel shows updated status');

// Helper function to make HTTP requests
function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (error) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Step 1: Create booking
async function createBooking() {
  console.log('\n📝 Creating booking...');
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/bookings/public',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify(bookingData))
    }
  };

  try {
    const response = await makeRequest(options, bookingData);
    console.log('✅ Booking creation:', response.status === 200 || response.status === 201 ? 'SUCCESS' : 'FAILED');
    
    if (response.status === 200 || response.status === 201) {
      const actualBookingId = response.data.booking._id;
      console.log('🆔 Actual Booking ID:', actualBookingId);
      console.log('📋 Initial Booking Payment Status:', response.data.booking.paymentStatus || 'pending');
      return actualBookingId;
    } else {
      console.log('❌ Booking error:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Booking request failed:', error.message);
    return null;
  }
}

// Step 2: Create payment
async function createPayment(actualBookingId) {
  console.log('\n💳 Creating payment...');
  
  const paymentData = {
    bookingId: actualBookingId,
    userId: generateDummyObjectId(),
    packageId: packageId,
    paymentMode: 'UPI',
    baseAmount: 45998,
    gstAmount: 8279,
    totalAmount: 54277,
    paymentStatus: 'Success'
  };
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/payments',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify(paymentData))
    }
  };

  try {
    const response = await makeRequest(options, paymentData);
    console.log('✅ Payment creation:', response.status === 201 ? 'SUCCESS' : 'FAILED');
    
    if (response.status === 201) {
      const payment = response.data.data;
      console.log('💾 Payment ID:', payment._id);
      console.log('🔗 Transaction ID:', payment.transactionId);
      console.log('💰 Payment Status:', payment.paymentStatus);
      return { bookingId: actualBookingId, transactionId: payment.transactionId };
    } else {
      console.log('❌ Payment error:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Payment request failed:', error.message);
    return null;
  }
}

// Step 3: Simulate payment gateway webhook
async function simulateWebhook(bookingId, transactionId) {
  console.log('\n🔔 Simulating payment gateway webhook...');
  
  const webhookData = {
    transaction_id: transactionId,
    status: 'success',
    booking_id: bookingId
  };
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/payments/webhook',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify(webhookData))
    }
  };

  try {
    const response = await makeRequest(options, webhookData);
    console.log('✅ Webhook processing:', response.status === 200 ? 'SUCCESS' : 'FAILED');
    
    if (response.status === 200) {
      console.log('🔗 Webhook response:', response.data);
      return true;
    } else {
      console.log('❌ Webhook error:', response.data);
      return false;
    }
  } catch (error) {
    console.error('❌ Webhook request failed:', error.message);
    return false;
  }
}

// Step 4: Verify admin panel shows updated status
async function verifyAdminPanel(bookingId) {
  console.log('\n🔍 Verifying admin panel shows updated status...');
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/bookings',
    method: 'GET'
  };

  try {
    const response = await makeRequest(options);
    console.log('✅ Admin fetch:', response.status === 200 ? 'SUCCESS' : 'FAILED');
    
    if (response.status === 200) {
      const bookings = Array.isArray(response.data) ? response.data : [response.data];
      const booking = bookings.find(b => b._id === bookingId);
      
      if (booking) {
        console.log('📋 Final Booking Payment Status:', booking.paymentStatus || 'pending');
        console.log('📋 Final Booking Status:', booking.status || 'pending');
        
        if (booking.paymentStatus === 'paid' && booking.status === 'confirmed') {
          console.log('🎉 PAYMENT STATUS SYNCHRONIZATION COMPLETE!');
          console.log('✅ Admin panel will show "Success/Paid" instead of "Pending"');
          return true;
        } else {
          console.log('❌ Payment status not properly synchronized');
          console.log('Expected: paymentStatus=paid, status=confirmed');
          console.log(`Actual: paymentStatus=${booking.paymentStatus}, status=${booking.status}`);
          return false;
        }
      } else {
        console.log('❌ Booking not found in admin panel');
        return false;
      }
    } else {
      console.log('❌ Admin fetch error:', response.data);
      return false;
    }
  } catch (error) {
    console.error('❌ Admin fetch request failed:', error.message);
    return false;
  }
}

// Run the complete test
async function runCompleteTest() {
  console.log('🎯 Starting Complete Payment Flow Test...\n');
  
  try {
    // Step 1: Create booking
    const actualBookingId = await createBooking();
    if (!actualBookingId) {
      console.log('\n💥 Test FAILED: Could not create booking');
      return;
    }

    // Step 2: Create payment
    const paymentResult = await createPayment(actualBookingId);
    if (!paymentResult) {
      console.log('\n💥 Test FAILED: Could not create payment');
      return;
    }

    // Step 3: Simulate webhook
    const webhookSuccess = await simulateWebhook(paymentResult.bookingId, paymentResult.transactionId);
    if (!webhookSuccess) {
      console.log('\n💥 Test FAILED: Could not process webhook');
      return;
    }

    // Step 4: Verify admin panel
    const isSynchronized = await verifyAdminPanel(paymentResult.bookingId);
    
    if (isSynchronized) {
      console.log('\n🏆 COMPLETE PAYMENT FLOW TEST PASSED!');
      console.log('✅ Booking created with real ID');
      console.log('✅ Payment created and linked to booking');
      console.log('✅ Webhook processed successfully');
      console.log('✅ Booking payment status updated to "paid"');
      console.log('✅ Booking status updated to "confirmed"');
      console.log('✅ Admin panel will show correct payment status');
      console.log('✅ No more "Pending" status for successful payments');
    } else {
      console.log('\n❌ COMPLETE PAYMENT FLOW TEST FAILED!');
    }
    
  } catch (error) {
    console.error('\n💥 Test Error:', error.message);
  }
}

// Run the test
runCompleteTest();
