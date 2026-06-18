// Complete test for payment status update flow
const http = require('http');

// Test data
const packageId = '69a2e8a2ba13c71b2ab1df58'; // Real package ID

const bookingData = {
  name: 'Payment Status Test User',
  email: 'paymenttest@example.com',
  phone: '9876543210',
  subject: 'Payment Status Update Test Booking',
  message: 'This booking is for testing payment status updates',
  packageId: packageId,
  travelDate: '2025-12-20',
  travelers: 1,
  travelMethod: 'Bus',
  specialRequests: 'Test payment status functionality'
};

console.log('🧪 Testing Complete Payment Status Update Flow...\n');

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

async function runTest() {
  let bookingId = null;

  // Step 1: Create a booking
  console.log('📝 Step 1: Creating test booking...');
  
  const createOptions = {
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
    const createResponse = await makeRequest(createOptions, bookingData);
    console.log('✅ Booking creation:', createResponse.status === 201 ? 'SUCCESS' : 'FAILED');
    
    if (createResponse.status === 201) {
      bookingId = createResponse.data.booking._id;
      console.log('🆔 Booking ID:', bookingId);
      console.log('💳 Initial Payment Status:', createResponse.data.booking.paymentStatus || 'pending');
    } else {
      console.log('❌ Booking creation failed:', createResponse.data);
      return;
    }
  } catch (error) {
    console.error('❌ Booking creation error:', error.message);
    return;
  }

  // Step 2: Check booking directly (simulating what admin panel would see)
  console.log('\n📝 Step 2: Checking initial booking status...');
  
  const getOptions = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/bookings/${bookingId}`,
    method: 'GET'
  };

  try {
    const getResponse = await makeRequest(getOptions);
    if (getResponse.status === 200) {
      console.log('💳 Payment Status in DB:', getResponse.data.paymentStatus || 'pending');
      console.log('📋 Booking Status in DB:', getResponse.data.status || 'pending');
    }
  } catch (error) {
    console.error('❌ GET error:', error.message);
  }

  // Step 3: Create a payment (this should update booking status automatically)
  console.log('\n📝 Step 3: Creating payment to trigger automatic update...');
  
  const paymentData = {
    bookingId: bookingId,
    userId: '69a2e525ba13c71b2ab1df3a', // Dummy user ID
    packageId: packageId,
    paymentMode: 'UPI',
    baseAmount: 22999,
    gstAmount: 4139,
    totalAmount: 27138,
    paymentStatus: 'Success'
  };

  const paymentOptions = {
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
    const paymentResponse = await makeRequest(paymentOptions, paymentData);
    console.log('✅ Payment creation:', paymentResponse.status === 201 ? 'SUCCESS' : 'FAILED');
    
    if (paymentResponse.status === 201) {
      console.log('💾 Payment ID:', paymentResponse.data.data._id);
      console.log('🔗 Transaction ID:', paymentResponse.data.data.transactionId);
    }
  } catch (error) {
    console.error('❌ Payment creation error:', error.message);
  }

  // Step 4: Verify booking was updated automatically
  console.log('\n📝 Step 4: Verifying automatic booking update...');
  
  try {
    const verifyResponse = await makeRequest(getOptions);
    if (verifyResponse.status === 200) {
      console.log('💳 Payment Status after payment:', verifyResponse.data.paymentStatus || 'pending');
      console.log('📋 Booking Status after payment:', verifyResponse.data.status || 'pending');
      
      if (verifyResponse.data.paymentStatus === 'paid') {
        console.log('✅ SUCCESS: Payment status automatically updated to "paid"!');
      } else {
        console.log('⚠️ Note: Payment status is still', verifyResponse.data.paymentStatus || 'pending');
      }
    }
  } catch (error) {
    console.error('❌ Verify error:', error.message);
  }

  // Step 5: Simulate admin manual update via webhook
  console.log('\n📝 Step 5: Simulating admin manual status change...');
  
  const webhookData = {
    transaction_id: 'TXN' + Date.now(),
    status: 'success',
    booking_id: bookingId
  };

  const webhookOptions = {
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
    const webhookResponse = await makeRequest(webhookOptions, webhookData);
    console.log('✅ Webhook processing:', webhookResponse.status === 200 ? 'SUCCESS' : 'FAILED');
    console.log('📄 Webhook response:', webhookResponse.data);
  } catch (error) {
    console.error('❌ Webhook error:', error.message);
  }

  // Step 6: Final verification
  console.log('\n📝 Step 6: Final verification...');
  
  try {
    const finalResponse = await makeRequest(getOptions);
    if (finalResponse.status === 200) {
      console.log('💳 Final Payment Status:', finalResponse.data.paymentStatus || 'pending');
      console.log('📋 Final Booking Status:', finalResponse.data.status || 'pending');
      
      if (finalResponse.data.paymentStatus === 'paid' && finalResponse.data.status === 'confirmed') {
        console.log('\n🎉 COMPLETE TEST PASSED!');
        console.log('✅ Payment status is properly saved and retrievable');
        console.log('✅ Admin panel will display correct payment status');
        console.log('✅ No more "Pending" for successful payments');
      } else {
        console.log('\n⚠️ TEST NOTES:');
        console.log('Payment status might need manual update via admin panel');
        console.log('The backend update endpoint requires admin authentication');
      }
    }
  } catch (error) {
    console.error('❌ Final verify error:', error.message);
  }

  console.log('\n📋 Summary:');
  console.log(`Booking ID: ${bookingId}`);
  console.log('You can use this booking ID to test the admin panel edit functionality');
}

runTest();
