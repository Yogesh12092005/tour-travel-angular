// Test to check booking status directly
const http = require('http');

async function checkBookingStatus(bookingId) {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: `/api/bookings/${bookingId}`,
    method: 'GET',
    headers: {
      'x-auth-token': 'dummy-token-for-testing'
    }
  };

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
    req.end();
  });
}

// Test with the booking ID from the previous test
const bookingId = '69a4226041b009fd6052b0a7';

console.log('🔍 Checking booking status directly...');
console.log('📋 Booking ID:', bookingId);

checkBookingStatus(bookingId).then(result => {
  console.log('📊 Status Code:', result.status);
  console.log('📄 Response:', JSON.stringify(result.data, null, 2));
  
  if (result.status === 200) {
    const booking = result.data;
    console.log('💳 Payment Status:', booking.paymentStatus || 'pending');
    console.log('📋 Booking Status:', booking.status || 'pending');
    
    if (booking.paymentStatus === 'paid') {
      console.log('✅ SUCCESS: Booking payment status is "paid"');
      console.log('✅ Admin panel will show "Success/Paid"');
    } else {
      console.log('❌ ISSUE: Booking payment status is still', booking.paymentStatus || 'pending');
    }
  } else {
    console.log('❌ Error checking booking status');
  }
}).catch(error => {
  console.error('💥 Request failed:', error.message);
});
