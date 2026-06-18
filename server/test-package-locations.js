/**
 * Test script to verify startLocation and endLocation fields are working
 * Run this after the migration to test API endpoints
 * 
 * Usage: node test-package-locations.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
const makeRequest = (path, method = 'GET', data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
};

// Test functions
const testGetPackages = async () => {
  console.log('\n📦 Testing GET /api/packages (all packages)...');
  try {
    const response = await makeRequest('/api/packages');
    console.log('Status:', response.status);
    
    if (response.data && response.data.packages) {
      console.log(`Found ${response.data.packages.length} packages`);
      
      // Check first package for new fields
      if (response.data.packages.length > 0) {
        const pkg = response.data.packages[0];
        console.log('Sample package fields:');
        console.log('  - title:', pkg.title);
        console.log('  - startLocation:', pkg.startLocation);
        console.log('  - endLocation:', pkg.endLocation);
        
        if (pkg.startLocation !== undefined && pkg.endLocation !== undefined) {
          console.log('✅ startLocation and endLocation fields are present in API response!');
        } else {
          console.log('❌ startLocation or endLocation missing from API response');
        }
      }
    }
    return response;
  } catch (error) {
    console.error('❌ Error testing GET packages:', error.message);
    return null;
  }
};

const testGetPackageById = async (id) => {
  console.log(`\n📦 Testing GET /api/packages/${id}...`);
  try {
    const response = await makeRequest(`/api/packages/${id}`);
    console.log('Status:', response.status);
    
    if (response.data && response.data.package) {
      const pkg = response.data.package;
      console.log('Package fields:');
      console.log('  - title:', pkg.title);
      console.log('  - startLocation:', pkg.startLocation);
      console.log('  - endLocation:', pkg.endLocation);
      
      if (pkg.startLocation !== undefined && pkg.endLocation !== undefined) {
        console.log('✅ startLocation and endLocation are present in single package response!');
      } else {
        console.log('❌ startLocation or endLocation missing from single package');
      }
    }
    return response;
  } catch (error) {
    console.error('❌ Error testing GET package by ID:', error.message);
    return null;
  }
};

// Main test runner
const runTests = async () => {
  console.log('🚀 Starting Package Location Fields Test');
  console.log('=' .repeat(50));
  
  // Test 1: Get all packages
  const allPackages = await testGetPackages();
  
  // Test 2: Get single package if available
  if (allPackages && allPackages.data && allPackages.data.packages && allPackages.data.packages.length > 0) {
    const firstId = allPackages.data.packages[0]._id;
    await testGetPackageById(firstId);
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('🏁 Test completed!');
  console.log('\nNext steps:');
  console.log('1. If fields are missing, run: node migrate-package-locations.js');
  console.log('2. Restart the Node.js server if schema was recently updated');
  console.log('3. Check browser console for any frontend errors');
};

// Run tests
runTests().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});
