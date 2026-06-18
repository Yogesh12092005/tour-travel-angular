const mongoose = require('mongoose');

const GallerySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['destinations', 'activities', 'accommodations', 'culture', 'nature', 'adventure']
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  tourType: {
    type: String,
    required: true,
    enum: ['Hill Station', 'Beach', 'Adventure', 'Honeymoon', 'Cultural', 'Wildlife', 'Spiritual']
  },
  tags: [{
    type: String
  }],
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Gallery', GallerySchema);
