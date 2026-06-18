  const mongoose = require('mongoose');

const PackageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  duration: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['adventure', 'cultural', 'beach', 'mountain', 'city', 'wildlife', 'hill-station', 'honeymoon', 'historical', 'heritage', 'nature', 'romantic', 'spiritual']
  },
  location: {
    type: String,
    required: true
  },
  startLocation: {
    type: String,
    required: true,
    default: ''
  },
  endLocation: {
    type: String,
    required: true,
    default: ''
  },
  image: {
    type: String,
    required: true
  },
  highlights: [{
    type: String
  }],
  inclusions: [{
    type: String
  }],
  exclusions: [{
    type: String
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  ratingSum: {
    type: Number,
    default: 0
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  available: {
    type: Boolean,
    default: true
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

module.exports = mongoose.model('Package', PackageSchema);
