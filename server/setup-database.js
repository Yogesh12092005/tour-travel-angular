const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Package = require('./models/Package');
const Gallery = require('./models/Gallery');
const Booking = require('./models/Booking');

async function setupDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tour-travel');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Package.deleteMany({});
    await Gallery.deleteMany({});
    await Booking.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@gmail.com',
      password: 'admin123',
      phone: '+1234567890',
      role: 'admin',
      status: 'active'
    });
    await adminUser.save();
    console.log('Created admin user');

    // Create sample packages
    const packages = [
      {
        title: 'Bali Adventure Package',
        description: 'Experience the beautiful island of Bali with our comprehensive adventure package.',
        price: 1299,
        duration: '7 days 6 nights',
        category: 'adventure',
        location: 'Bali, Indonesia',
        image: 'https://images.unsplash.com/photo-1537953773345-d172ccf0cf1c?w=800',
        highlights: ['Temple visits', 'Beach activities', 'Traditional dance shows', 'Spa treatments'],
        inclusions: ['Accommodation', 'Daily breakfast', 'Airport transfers', 'Guided tours'],
        exclusions: ['Airfare', 'Lunch and dinner', 'Personal expenses'],
        rating: 4.5,
        reviews: 128
      },
      {
        title: 'European Grand Tour',
        description: 'Discover the best of Europe with our comprehensive tour package.',
        price: 2499,
        duration: '14 days 13 nights',
        category: 'cultural',
        location: 'Multiple European cities',
        image: 'https://images.unsplash.com/photo-1512452475119-b3c938593b4a?w=800',
        highlights: ['Paris, Rome, Barcelona', 'Historical monuments', 'Museum visits', 'Local cuisine'],
        inclusions: ['4-star hotels', 'Daily breakfast', 'Transportation', 'Tour guide'],
        exclusions: ['Airfare', 'Most meals', 'Travel insurance'],
        rating: 4.8,
        reviews: 256
      },
      {
        title: 'Thailand Explorer',
        description: 'Explore the wonders of Thailand from beaches to mountains.',
        price: 899,
        duration: '5 days 4 nights',
        category: 'beach',
        location: 'Bangkok & Phuket',
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
        highlights: ['Beach resorts', 'Temple tours', 'Floating market', 'Thai massage'],
        inclusions: ['Hotel stay', 'Breakfast', 'City tours', 'Boat trips'],
        exclusions: ['Airfare', 'Lunch and dinner', 'Shopping'],
        rating: 4.3,
        reviews: 89
      }
    ];

    for (const pkg of packages) {
      const packageDoc = new Package(pkg);
      await packageDoc.save();
    }
    console.log('Created sample packages');

    // Create sample gallery images
    const galleryImages = [
      {
        title: 'Sunset at Bali Beach',
        description: 'Beautiful sunset view at one of Bali\'s pristine beaches.',
        image: 'https://images.unsplash.com/photo-1537953773345-d172ccf0cf1c?w=800',
        category: 'destinations',
        location: 'Bali, Indonesia',
        tourType: 'Beach',
        tags: ['bali', 'beach', 'sunset'],
        featured: true
      },
      {
        title: 'Mountain Adventure',
        description: 'Thrilling mountain climbing experience.',
        image: 'https://images.unsplash.com/photo-1464822759844-d150baec0494?w=800',
        category: 'adventure',
        location: 'Himalayas',
        tourType: 'Adventure',
        tags: ['mountain', 'climbing', 'nature'],
        featured: false
      },
      {
        title: 'Cultural Heritage',
        description: 'Ancient temple with rich cultural history.',
        image: 'https://images.unsplash.com/photo-1512452475119-b3c938593b4a?w=800',
        category: 'culture',
        location: 'Europe',
        tourType: 'Cultural',
        tags: ['temple', 'history', 'architecture'],
        featured: true
      }
    ];

    for (const img of galleryImages) {
      const galleryDoc = new Gallery(img);
      await galleryDoc.save();
    }
    console.log('Created sample gallery images');

    // Create sample users
    const users = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '+1234567891',
        role: 'user',
        status: 'active'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        phone: '+1234567892',
        role: 'user',
        status: 'active'
      }
    ];

    for (const user of users) {
      const userDoc = new User(user);
      await userDoc.save();
    }
    console.log('Created sample users');

    console.log('Database setup completed successfully!');
    console.log('Admin login: admin@gmail.com / admin123');
    
  } catch (error) {
    console.error('Database setup error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

setupDatabase();
