const mongoose = require('mongoose');
const Package = require('./models/Package');

mongoose.connect('mongodb://localhost:27017/tour-travel', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(async () => {
  console.log('Connected to MongoDB');
  
  try {
    // Get all packages with their current ratings
    const packages = await Package.find().select('title rating reviews ratingSum ratingCount').sort({ title: 1 });
    
    console.log('All packages and their ratings:');
    console.log('=====================================');
    
    packages.forEach(pkg => {
      console.log(`${pkg.title}:`);
      console.log(`  - rating: ${pkg.rating}`);
      console.log(`  - reviews: ${pkg.reviews}`);
      console.log(`  - ratingSum: ${pkg.ratingSum}`);
      console.log(`  - ratingCount: ${pkg.ratingCount}`);
      console.log('');
    });
    
    // Check if any packages need rating recalculation
    console.log('Checking for rating inconsistencies...');
    
    const PackageReview = require('./models/PackageReview');
    
    for (const pkg of packages) {
      const approvedReviews = await PackageReview.find({ 
        package: pkg._id, 
        status: 'approved' 
      }).select('rating');
      
      const actualCount = approvedReviews.length;
      const actualSum = approvedReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
      const actualRating = actualCount ? Number((actualSum / actualCount).toFixed(1)) : 0;
      
      const needsUpdate = 
        pkg.reviews !== actualCount || 
        pkg.ratingSum !== actualSum || 
        pkg.ratingCount !== actualCount ||
        pkg.rating !== actualRating;
      
      if (needsUpdate) {
        console.log(`⚠️  ${pkg.title} needs rating update:`);
        console.log(`   Current: rating=${pkg.rating}, reviews=${pkg.reviews}, sum=${pkg.ratingSum}, count=${pkg.ratingCount}`);
        console.log(`   Should be: rating=${actualRating}, reviews=${actualCount}, sum=${actualSum}, count=${actualCount}`);
        
        // Update the package
        await Package.findByIdAndUpdate(pkg._id, {
          rating: actualRating,
          reviews: actualCount,
          ratingSum: actualSum,
          ratingCount: actualCount,
          updatedAt: Date.now()
        });
        
        console.log(`   ✅ Updated ${pkg.title}`);
      } else {
        console.log(`✅ ${pkg.title} ratings are correct`);
      }
      console.log('');
    }
    
    console.log('Rating verification complete!');
    
  } catch (error) {
    console.error('Error:', error);
  }
  
  mongoose.connection.close();
}).catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});
