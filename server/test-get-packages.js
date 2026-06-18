// Simple script to get available packages
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/packages',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    try {
      const packages = JSON.parse(body);
      console.log('Available packages:');
      if (Array.isArray(packages) && packages.length > 0) {
        packages.slice(0, 3).forEach((pkg, index) => {
          console.log(`${index + 1}. ID: ${pkg._id}, Name: ${pkg.title || pkg.packageName}, Price: ${pkg.price}`);
        });
      } else {
        console.log('No packages found');
      }
    } catch (error) {
      console.log('Response:', body);
    }
  });
});

req.on('error', (error) => {
  console.error('Request error:', error.message);
});

req.end();
