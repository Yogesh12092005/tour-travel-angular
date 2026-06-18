// Test API endpoints to verify data is being returned correctly
const http = require('http');

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve(jsonData);
        } catch (error) {
          resolve(data);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');
    
    // Test packages endpoint
    console.log('1. Testing /api/packages endpoint:');
    const packages = await makeRequest('/api/packages');
    
    if (Array.isArray(packages)) {
      console.log(`✅ Found ${packages.length} packages`);
      
      packages.forEach(pkg => {
        console.log(`   ${pkg.title}: rating=${pkg.rating}, reviews=${pkg.reviews}`);
      });
    } else {
      console.log('❌ Unexpected response format:', packages);
    }
    
    console.log('\n2. Testing /api/reviews/package/[id] for manali:');
    
    // Find manali package ID
    const manaliPackage = packages.find(p => p.title === 'manali');
    if (manaliPackage) {
      const reviews = await makeRequest(`/api/reviews/package/${manaliPackage._id}`);
      console.log(`✅ Found ${reviews.length} reviews for manali`);
      reviews.forEach(review => {
        console.log(`   User: ${review.user?.name || 'N/A'}, Rating: ${review.rating}, Status: ${review.status}`);
      });
    }
    
    console.log('\n3. Testing /api/reviews/admin endpoint:');
    try {
      const adminReviews = await makeRequest('/api/reviews/admin');
      console.log(`✅ Found ${adminReviews.length} total reviews in admin`);
    } catch (error) {
      console.log('❌ Admin reviews endpoint failed (expected - needs auth)');
    }
    
  } catch (error) {
    console.error('API Test Error:', error.message);
  }
}

testAPI();
