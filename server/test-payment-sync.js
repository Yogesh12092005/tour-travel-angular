// Test script to verify complete payment status synchronization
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
const bookingId = generateDummyObjectId();
const userId = generateDummyObjectId();
const packageId = '69a2e8a2ba13c71b2ab1df58'; // Real package ID from database

const bookingData = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '1234567890',
  subject: 'Test Booking - Surat–Saputara Hill Tour',
  message: 'Test booking for payment sync verification',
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

const paymentData = {
  bookingId: bookingId,
  userId: userId,
  packageId: packageId,
  paymentMode: 'UPI',
  baseAmount: 45998,
  gstAmount: 8279,
  totalAmount: 54277,
  paymentStatus: 'Success'
};

console.log('🧪 Testing Payment Status Synchronization...');
console.log('📋 Step 1: Creating booking...');
console.log('📋 Step 2: Creating payment with linked bookingId...');
console.log('📋 Step 3: Verifying admin panel can fetch payment status...');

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
    console.log('📄 Full response:', JSON.stringify(response.data, null, 2));
    
    if (response.status === 200 || response.status === 201) {
      const actualBookingId = response.data.booking?._id || response.data._id || response.data.data?._id || response.data.id;
      console.log('🆔 Actual Booking ID:', actualBookingId);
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

// Step 2: Create payment with actual booking ID
async function createPayment(actualBookingId) {
  console.log('\n💳 Creating payment...');
  
  // Update payment data with actual booking ID
  paymentData.bookingId = actualBookingId;
  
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
      console.log('💾 Payment ID:', response.data.data._id);
      console.log('🔗 Transaction ID:', response.data.data.transactionId);
      console.log('💰 Payment Status:', response.data.data.paymentStatus);
      console.log('📋 Linked Booking ID:', response.data.data.bookingId);
      return actualBookingId;
    } else {
      console.log('❌ Payment error:', response.data);
      return null;
    }
  } catch (error) {
    console.error('❌ Payment request failed:', error.message);
    return null;
  }
}

// Step 3: Verify admin panel can fetch payment status
async function verifyAdminPanel(bookingId) {
  console.log('\n🔍 Verifying admin panel payment status fetch...');
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/payments/booking/${bookingId}`,
    method: 'GET'
  };

  try {
    const response = await makeRequest(options);
    console.log('✅ Admin fetch:', response.status === 200 ? 'SUCCESS' : 'FAILED');
    
    if (response.status === 200 && response.data.success) {
      const payments = response.data.data;
      if (payments && payments.length > 0) {
        const payment = payments[0];
        console.log('💰 Payment Status in Admin:', payment.paymentStatus);
        console.log('💵 Amount:', payment.totalAmount);
        console.log('📅 Payment Date:', payment.paymentDate);
        
        if (payment.paymentStatus === 'Success') {
          console.log('🎉 Payment status synchronization VERIFIED!');
          return true;
        } else {
          console.log('❌ Payment status not synchronized correctly');
          return false;
        }
      } else {
        console.log('❌ No payment found for booking');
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
async function runSynchronizationTest() {
  console.log('🚀 Starting Payment Status Synchronization Test...\n');
  
  try {
    // Step 1: Create booking
    const actualBookingId = await createBooking();
    if (!actualBookingId) {
      console.log('\n💥 Test FAILED: Could not create booking');
      return;
    }

    // Step 2: Create payment with linked booking ID
    const linkedBookingId = await createPayment(actualBookingId);
    if (!linkedBookingId) {
      console.log('\n💥 Test FAILED: Could not create payment');
      return;
    }

    // Step 3: Verify admin panel can see the payment status
    const isSynchronized = await verifyAdminPanel(linkedBookingId);
    
    if (isSynchronized) {
      console.log('\n🎉 PAYMENT STATUS SYNCHRONIZATION TEST PASSED!');
      console.log('✅ Booking created with real ID');
      console.log('✅ Payment linked to actual booking ID');
      console.log('✅ Admin panel can fetch real-time payment status');
      console.log('✅ Payment status shows "Success" instead of "Pending"');
    } else {
      console.log('\n❌ PAYMENT STATUS SYNCHRONIZATION TEST FAILED!');
    }
    
  } catch (error) {
    console.error('\n💥 Test Error:', error.message);
  }
}

// Run the test
runSynchronizationTest();
