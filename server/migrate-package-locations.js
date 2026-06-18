/**
 * Migration script to add startLocation and endLocation to existing packages
 * Run this script to update all packages in MongoDB with default values
 * 
 * Usage: node migrate-package-locations.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tour-travel', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

// Migration function
const migratePackages = async () => {
  try {
    // Dynamic import of Package model
    const Package = require('./models/Package');
    
    console.log('Starting migration...');
    
    // Find all packages that don't have startLocation or endLocation
    const packages = await Package.find({
      $or: [
        { startLocation: { $exists: false } },
        { endLocation: { $exists: false } }
      ]
    });
    
    console.log(`Found ${packages.length} packages to update`);
    
    // Update each package
    for (const pkg of packages) {
      pkg.startLocation = pkg.startLocation || 'Not Specified';
      pkg.endLocation = pkg.endLocation || 'Not Specified';
      await pkg.save();
      console.log(`Updated package: ${pkg.title} - startLocation: ${pkg.startLocation}, endLocation: ${pkg.endLocation}`);
    }
    
    console.log('\nMigration completed successfully!');
    console.log(`Updated ${packages.length} packages`);
    
    // Verify all packages now have the fields
    const remaining = await Package.countDocuments({
      $or: [
        { startLocation: { $exists: false } },
        { endLocation: { $exists: false } }
      ]
    });
    
    console.log(`Remaining packages without fields: ${remaining}`);
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run migration
const runMigration = async () => {
  await connectDB();
  await migratePackages();
  mongoose.connection.close();
  process.exit(0);
};

runMigration();
