const Package = require('../models/Package');
const { validationResult } = require('express-validator');

// @desc    Get all packages
// @route   GET /api/packages
// @access  Public
exports.getPackages = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, duration, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = { available: true };
    
    if (category) {
      query.category = category;
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    if (duration) {
      query.duration = { $regex: duration, $options: 'i' };
    }

    const packages = await Package.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Package.countDocuments(query);

    res.json({
      success: true,
      count: packages.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      packages
    });
  } catch (error) {
    console.error('Get packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single package
// @route   GET /api/packages/:id
// @access  Public
exports.getPackageById = async (req, res) => {
  try {
    const packageItem = await Package.findById(req.params.id);
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.json({
      success: true,
      package: packageItem
    });
  } catch (error) {
    console.error('Get package error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create a package
// @route   POST /api/packages
// @access  Private (Admin only)
exports.createPackage = async (req, res) => {
  try {
    console.log('DEBUG - createPackage - req.body:', JSON.stringify(req.body, null, 2));
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const packageData = req.body;
    console.log('DEBUG - packageData to save:', JSON.stringify(packageData, null, 2));
    
    const packageItem = new Package(packageData);
    console.log('DEBUG - Package instance before save:', JSON.stringify(packageItem.toObject(), null, 2));
    
    await packageItem.save();
    console.log('DEBUG - Saved package:', JSON.stringify(packageItem.toObject(), null, 2));

    res.status(201).json({
      success: true,
      package: packageItem
    });
  } catch (error) {
    console.error('Create package error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update a package
// @route   PUT /api/packages/:id
// @access  Private (Admin only)
exports.updatePackage = async (req, res) => {
  try {
    let packageItem = await Package.findById(req.params.id);
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    packageItem = await Package.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      package: packageItem
    });
  } catch (error) {
    console.error('Update package error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete a package
// @route   DELETE /api/packages/:id
// @access  Private (Admin only)
exports.deletePackage = async (req, res) => {
  try {
    const packageItem = await Package.findById(req.params.id);
    
    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    await packageItem.deleteOne();

    res.json({
      success: true,
      message: 'Package deleted successfully'
    });
  } catch (error) {
    console.error('Delete package error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search packages
// @route   GET /api/packages/search/:query
// @access  Public
exports.searchPackages = async (req, res) => {
  try {
    const { query } = req.params;
    const packages = await Package.find({
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } },
        { highlights: { $in: [new RegExp(query, 'i')] } }
      ],
      available: true
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: packages.length,
      packages
    });
  } catch (error) {
    console.error('Search packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
