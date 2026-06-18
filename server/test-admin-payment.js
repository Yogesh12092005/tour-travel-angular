// Test script to create a payment and test admin booking integration
const http = require('http');

// Generate dummy ObjectId (exactly 24 hex characters)
function generateDummyObjectId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  let randomHex = '';
  for (let i = 0; i < 16; i++) {
    randomHex += Math.floor(Math.random() * 16).toString(16);
  }
  return (timestamp + randomHex).substring(0, 24); // Ensure exactly 24 characters
}

const bookingId = generateDummyObjectId();
const paymentData = {
  bookingId: bookingId,
  userId: generateDummyObjectId(),
  packageId: generateDummyObjectId(),
  paymentMode: 'UPI',
  baseAmount: 5000,
  gstAmount: 900,
  totalAmount: 5900,
  paymentStatus: 'Success'
};

console.log('🧪 Testing Admin Payment Integration...');
console.log('📤 Creating payment with booking ID:', bookingId);

// Create payment
const createPayment = () => {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(paymentData);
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

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          console.log('✅ Payment created:', response.success ? 'SUCCESS' : 'FAILED');
          if (response.success) {
            console.log('💾 Payment ID:', response.data._id);
            console.log('🔗 Transaction ID:', response.data.transactionId);
            resolve(bookingId);
          } else {
            console.log('❌ Error:', response.message);
            reject(new Error(response.message));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
};

// Test fetching payment by booking ID
const testFetchPayment = (bookingId) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: `/api/payments/booking/${bookingId}`,
      method: 'GET'
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          console.log('🔍 Fetching payment by booking ID...');
          console.log('✅ Fetch result:', response.success ? 'SUCCESS' : 'FAILED');
          if (response.success && response.data.length > 0) {
            const payment = response.data[0];
            console.log('💰 Payment Status:', payment.paymentStatus);
            console.log('💵 Amount:', payment.totalAmount);
            console.log('📅 Payment Date:', payment.paymentDate);
            resolve(payment);
          } else {
            console.log('❌ No payment found for booking');
            resolve(null);
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
};

// Run the test
async function runTest() {
  try {
    const createdBookingId = await createPayment();
    const fetchedPayment = await testFetchPayment(createdBookingId);
    
    if (fetchedPayment) {
      console.log('\n🎉 Admin Payment Integration Test PASSED!');
      console.log('📊 Payment status will be displayed in admin booking table');
    } else {
      console.log('\n❌ Admin Payment Integration Test FAILED!');
    }
  } catch (error) {
    console.error('\n💥 Test Error:', error.message);
  }
}

runTest();
