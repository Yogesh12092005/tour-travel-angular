// Test script to verify paymentStatus update in backend
const http = require('http');

// Test data - update an existing booking with new payment status
const bookingId = '69a4226041b009fd6052b0a7'; // Use the booking ID from previous tests

const updateData = {
  paymentStatus: 'paid',
  status: 'confirmed'
};

console.log('🔍 Testing Payment Status Update in Backend...');
console.log('📋 Booking ID:', bookingId);
console.log('📤 Update Data:', updateData);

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

async function testPaymentStatusUpdate() {
  console.log('\n📝 Step 1: Get current booking status...');
  
  const getOptions = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/bookings/${bookingId}`,
    method: 'GET'
  };

  try {
    const getResponse = await makeRequest(getOptions);
    console.log('📊 GET Status Code:', getResponse.status);
    
    if (getResponse.status === 200) {
      console.log('💳 Current Payment Status:', getResponse.data.paymentStatus || 'pending');
      console.log('📋 Current Booking Status:', getResponse.data.status || 'pending');
    } else {
      console.log('❌ Failed to get booking:', getResponse.data);
      return;
    }
  } catch (error) {
    console.error('❌ GET request failed:', error.message);
    return;
  }

  console.log('\n📝 Step 2: Update payment status...');
  
  // Note: This test assumes admin authentication is bypassed or mocked
  const patchOptions = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/bookings/${bookingId}`,
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': 'dummy-admin-token', // This won't work without real auth
      'Content-Length': Buffer.byteLength(JSON.stringify(updateData))
    }
  };

  try {
    const patchResponse = await makeRequest(patchOptions, updateData);
    console.log('📊 PATCH Status Code:', patchResponse.status);
    console.log('📄 PATCH Response:', JSON.stringify(patchResponse.data, null, 2));
    
    if (patchResponse.status === 200) {
      console.log('✅ Update successful!');
      console.log('💳 Updated Payment Status:', patchResponse.data.paymentStatus);
      console.log('📋 Updated Booking Status:', patchResponse.data.status);
    } else {
      console.log('❌ Update failed:', patchResponse.data.message || patchResponse.data);
    }
  } catch (error) {
    console.error('❌ PATCH request failed:', error.message);
  }

  console.log('\n📝 Step 3: Verify the update...');
  
  try {
    const verifyResponse = await makeRequest(getOptions);
    console.log('📊 Verify Status Code:', verifyResponse.status);
    
    if (verifyResponse.status === 200) {
      console.log('💳 Verified Payment Status:', verifyResponse.data.paymentStatus || 'pending');
      console.log('📋 Verified Booking Status:', verifyResponse.data.status || 'pending');
      
      if (verifyResponse.data.paymentStatus === 'paid') {
        console.log('🎉 SUCCESS: Payment status was properly updated and persisted!');
      } else {
        console.log('❌ ISSUE: Payment status was not properly saved to database');
      }
    } else {
      console.log('❌ Failed to verify:', verifyResponse.data);
    }
  } catch (error) {
    console.error('❌ Verify request failed:', error.message);
  }
}

testPaymentStatusUpdate();
