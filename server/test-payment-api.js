// Test script to verify the payment API endpoint
const http = require('http');

const testData = {
  bookingId: '507f1f77bcf86cd799439011',
  userId: '507f1f77bcf86cd799439012',
  packageId: '507f1f77bcf86cd799439013',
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

console.log('Testing payment API endpoint...');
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
