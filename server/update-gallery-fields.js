const mongoose = require('mongoose');
const Gallery = require('./models/Gallery');
require('dotenv').config();

async function updateGalleryRecords() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tour-travel', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Find all gallery records that don't have location or tourType
    const galleriesToUpdate = await Gallery.find({
      $or: [
        { location: { $exists: false } },
        { location: null },
        { location: '' },
        { tourType: { $exists: false } },
        { tourType: null },
        { tourType: '' }
      ]
    });

    console.log(`Found ${galleriesToUpdate.length} gallery records to update`);

    // Update each record with appropriate default values
    for (const gallery of galleriesToUpdate) {
      let location = gallery.location || '';
      let tourType = gallery.tourType || '';

      // Set default location based on title or category
      if (!location) {
        if (gallery.title.toLowerCase().includes('shimla')) {
          location = 'Shimla, Himachal Pradesh';
        } else if (gallery.title.toLowerCase().includes('spiti')) {
          location = 'Spiti Valley, Himachal Pradesh';
        } else if (gallery.category === 'destinations') {
          location = 'Various Destinations';
        } else if (gallery.category === 'adventure') {
          location = 'Adventure Locations';
        } else {
          location = 'India';
        }
      }

      // Set default tour type based on category or title
      if (!tourType) {
        if (gallery.title.toLowerCase().includes('shimla') || gallery.title.toLowerCase().includes('hill')) {
          tourType = 'Hill Station';
        } else if (gallery.category === 'adventure') {
          tourType = 'Adventure';
        } else if (gallery.title.toLowerCase().includes('beach')) {
          tourType = 'Beach';
        } else if (gallery.category === 'culture') {
          tourType = 'Cultural';
        } else if (gallery.category === 'nature') {
          tourType = 'Wildlife';
        } else {
          tourType = 'Hill Station'; // Default to Hill Station
        }
      }

      // Update the record
      await Gallery.findByIdAndUpdate(gallery._id, {
        location: location,
        tourType: tourType,
        updatedAt: new Date()
      });

      console.log(`Updated gallery "${gallery.title}": Location="${location}", Tour Type="${tourType}"`);
    }

    console.log('Successfully updated all gallery records');
    process.exit(0);
  } catch (error) {
    console.error('Error updating gallery records:', error);
    process.exit(1);
  }
}

updateGalleryRecords();
