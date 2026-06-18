const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const packageController = require('../controllers/package.controller');
const auth = require('../middleware/auth');

// @route   GET /api/packages
// @desc    Get all packages with filtering and pagination
// @access  Public
router.get('/', packageController.getPackages);

// @route   GET /api/packages/search/:query
// @desc    Search packages
// @access  Public
router.get('/search/:query', packageController.searchPackages);

// @route   GET /api/packages/:id
// @desc    Get single package by ID
// @access  Public
router.get('/:id', packageController.getPackageById);

// @route   POST /api/packages
// @desc    Create a new package
// @access  Private (Admin only)
router.post(
  '/',
  [
    auth,
    check('title', 'Title is required').not().isEmpty().trim(),
    check('description', 'Description is required').not().isEmpty().trim(),
    check('price', 'Price is required and must be positive').isFloat({ min: 0 }),
    check('duration', 'Duration is required').not().isEmpty().trim(),
    check('category', 'Category is required').isIn(['domestic', 'international', 'adventure', 'cultural', 'religious', 'honeymoon']),
    check('image', 'Image URL is required').isURL(),
    check('maxTravelers', 'Maximum travelers is required and must be positive').isInt({ min: 1 })
  ],
  packageController.createPackage
);

// @route   PUT /api/packages/:id
// @desc    Update a package
// @access  Private (Admin only)
router.put(
  '/:id',
  [
    auth,
    check('title', 'Title is required').optional().not().isEmpty().trim(),
    check('description', 'Description is required').optional().not().isEmpty().trim(),
    check('price', 'Price must be positive').optional().isFloat({ min: 0 }),
    check('duration', 'Duration is required').optional().not().isEmpty().trim(),
    check('category', 'Category must be valid').optional().isIn(['domestic', 'international', 'adventure', 'cultural', 'religious', 'honeymoon']),
    check('image', 'Image URL must be valid').optional().isURL(),
    check('maxTravelers', 'Maximum travelers must be positive').optional().isInt({ min: 1 })
  ],
  packageController.updatePackage
);

// @route   DELETE /api/packages/:id
// @desc    Delete a package
// @access  Private (Admin only)
router.delete('/:id', auth, packageController.deletePackage);

module.exports = router;
