const mongoose = require('mongoose');
const PackageReview = require('./models/PackageReview');
const Package = require('./models/Package');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/tour-travel', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(async () => {
  console.log('Connected to MongoDB');
  
  try {
    // Check total reviews
    const totalReviews = await PackageReview.countDocuments();
    console.log('Total reviews in database:', totalReviews);
    
    // Check reviews by status
    const pendingReviews = await PackageReview.countDocuments({ status: 'pending' });
    const approvedReviews = await PackageReview.countDocuments({ status: 'approved' });
    const blockedReviews = await PackageReview.countDocuments({ status: 'blocked' });
    
    console.log('Reviews by status:');
    console.log('- Pending:', pendingReviews);
    console.log('- Approved:', approvedReviews);
    console.log('- Blocked:', blockedReviews);
    
    // Get sample reviews
    const sampleReviews = await PackageReview.find().limit(3).populate('package', 'title').populate('user', 'name email');
    console.log('\nSample reviews:');
    sampleReviews.forEach(review => {
      console.log(`- Package: ${review.package?.title || 'N/A'}, User: ${review.user?.name || 'N/A'}, Rating: ${review.rating}, Status: ${review.status}`);
    });
    
    // Check package ratings
    const packages = await Package.find().select('title rating reviews').limit(5);
    console.log('\nPackage ratings:');
    packages.forEach(pkg => {
      console.log(`- ${pkg.title}: rating=${pkg.rating}, reviews=${pkg.reviews}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  }
  
  mongoose.connection.close();
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});
