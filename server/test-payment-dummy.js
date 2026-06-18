// Test script with dummy IDs for academic project
const http = require('http');

const testData = {
  bookingId: 'dummy123booking456',
  userId: 'dummy123user456',
  packageId: 'dummy123package456',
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

console.log('Testing payment API with dummy IDs...');
console.log('Sending data:', testData);

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);

  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    console.log('Response Body:', body);
    try {
      const response = JSON.parse(body);
      console.log('Parsed Response:', response);
      if (response.success) {
        console.log('✅ Payment API working correctly!');
      } else {
        console.log('❌ Payment API failed:', response.message);
      }
    } catch (error) {
      console.log('Non-JSON Response:', body);
    }
  });
});

req.on('error', (error) => {
  console.error('Request Error:', error.message);
});

req.write(postData);
req.end();

console.log('Request sent. Waiting for response...');
