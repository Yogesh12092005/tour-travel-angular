// Integration test to verify the complete payment flow
const http = require('http');

// Test with proper 24-character hex ObjectIds like the frontend generates
function generateDummyObjectId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  let randomHex = '';
  for (let i = 0; i < 16; i++) {
    randomHex += Math.floor(Math.random() * 16).toString(16);
  }
  return timestamp + randomHex;
}

const testData = {
  bookingId: generateDummyObjectId(),
  userId: generateDummyObjectId(),
  packageId: generateDummyObjectId(),
  paymentMode: 'UPI',
  baseAmount: 5000,
  gstAmount: 900,
  totalAmount: 5900,
  paymentStatus: 'Success'
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/payments',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🧪 Testing Payment Integration...');
console.log('📤 Sending data:', testData);

const req = http.request(options, (res) => {
  console.log(`📊 Status Code: ${res.statusCode}`);
  
  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    try {
      const response = JSON.parse(body);
      console.log('📥 Response:', response);
      
      if (response.success) {
        console.log('✅ Payment Integration Test PASSED!');
        console.log('💾 Payment saved to MongoDB with ID:', response.data._id);
        console.log('🔗 Transaction ID:', response.data.transactionId);
        console.log('💰 Amount:', response.data.totalAmount);
        console.log('📅 Payment Date:', response.data.paymentDate);
      } else {
        console.log('❌ Payment Integration Test FAILED:', response.message);
      }
    } catch (error) {
      console.log('❌ Invalid JSON Response:', body);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request Error:', error.message);
});

req.write(postData);
req.end();

console.log('⏳ Waiting for response...');
