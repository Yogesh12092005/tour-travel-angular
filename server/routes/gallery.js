const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const auth = require('../middleware/auth');

// Get all gallery images
router.get('/', async (req, res) => {
  try {
    const { category, featured, tour_type } = req.query;
    
    let query = {};
    
    if (category) {
      query.category = category;
    }
    
    if (featured === 'true') {
      query.featured = true;
    }
    
    if (tour_type) {
      query.tourType = tour_type;
    }
    
    const images = await Gallery.find(query).sort({ createdAt: -1 });
    const payload = (images || []).map((img) => {
      const obj = img?.toObject ? img.toObject() : img;
      return {
        ...obj,
        imageUrl: obj?.imageUrl || obj?.image
      };
    });
    res.json(payload);
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    res.status(500).json({ message: 'Error fetching gallery images' });
  }
});

// Get single gallery image
router.get('/:id', async (req, res) => {
  try {
    const image = await Gallery.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }
    const obj = image?.toObject ? image.toObject() : image;
    res.json({
      ...obj,
      imageUrl: obj?.imageUrl || obj?.image
    });
  } catch (error) {
    console.error('Error fetching image:', error);
    res.status(500).json({ message: 'Error fetching image' });
  }
});

// Create gallery image (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const normalizedBody = { ...req.body };
    if (!normalizedBody.image && normalizedBody.imageUrl) {
      normalizedBody.image = normalizedBody.imageUrl;
    }
    if (!normalizedBody.image && normalizedBody.url) {
      normalizedBody.image = normalizedBody.url;
    }

    const imageData = new Gallery(normalizedBody);
    const savedImage = await imageData.save();
    const obj = savedImage?.toObject ? savedImage.toObject() : savedImage;
    res.status(201).json({
      ...obj,
      imageUrl: obj?.imageUrl || obj?.image
    });
  } catch (error) {
    console.error('Error creating gallery image:', error);
    if (error?.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error creating gallery image' });
  }
});

// Update gallery image (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const normalizedBody = { ...req.body };
    if (!normalizedBody.image && normalizedBody.imageUrl) {
      normalizedBody.image = normalizedBody.imageUrl;
    }
    if (!normalizedBody.image && normalizedBody.url) {
      normalizedBody.image = normalizedBody.url;
    }
    
    const image = await Gallery.findByIdAndUpdate(
      req.params.id,
      { ...normalizedBody, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }
    
    const obj = image?.toObject ? image.toObject() : image;
    res.json({
      ...obj,
      imageUrl: obj?.imageUrl || obj?.image
    });
  } catch (error) {
    console.error('Error updating image:', error);
    if (error?.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error updating image' });
  }
});

// Delete gallery image (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const image = await Gallery.findByIdAndDelete(req.params.id);
    
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }
    
    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ message: 'Error deleting image' });
  }
});

module.exports = router;
