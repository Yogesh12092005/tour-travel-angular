const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const PackageReview = require('../models/PackageReview');
const auth = require('../middleware/auth');

async function recalculatePackageRatings(packageId) {
  const approved = await PackageReview.find({ package: packageId, status: 'approved' }).select('rating');
  const ratingCount = approved.length;
  const ratingSum = approved.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
  const rating = ratingCount ? Number((ratingSum / ratingCount).toFixed(1)) : 0;

  await Package.findByIdAndUpdate(
    packageId,
    {
      rating,
      reviews: ratingCount,
      ratingSum,
      ratingCount,
      updatedAt: Date.now()
    },
    { new: false }
  );
}

// Create review (logged-in users only; only if booked)
router.post('/', auth, async (req, res) => {
  try {
    const { packageId, bookingId, rating, comment } = req.body;

    if (!packageId) {
      return res.status(400).json({ message: 'packageId is required' });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'rating must be a number between 1 and 5' });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ message: 'Package not found' });
    }

    const bookingQuery = { user: req.user._id, package: packageId, status: { $ne: 'cancelled' } };
    if (bookingId) {
      bookingQuery._id = bookingId;
    }

    const booking = await Booking.findOne(bookingQuery);
    if (!booking) {
      return res.status(403).json({ message: 'You can review only packages you have booked' });
    }

    const review = new PackageReview({
      package: packageId,
      user: req.user._id,
      booking: booking._id,
      rating: numericRating,
      comment: (comment || '').toString(),
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    await review.save();

    const populated = await PackageReview.findById(review._id)
      .populate('user', 'name email')
      .populate('package', 'title')
      .populate('booking', 'travelDate createdAt');

    res.status(201).json({ message: 'Review submitted for approval', review: populated });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this package' });
    }
    console.error('Error creating review:', error);
    res.status(500).json({ message: 'Error creating review' });
  }
});

// Get current user's reviews
router.get('/me', auth, async (req, res) => {
  try {
    const reviews = await PackageReview.find({ user: req.user._id })
      .populate('package', 'title')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching my reviews:', error);
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

// Public: get approved reviews for a package
router.get('/package/:packageId', async (req, res) => {
  try {
    const { packageId } = req.params;

    const reviews = await PackageReview.find({ package: packageId, status: 'approved' })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching package reviews:', error);
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

// Admin: list reviews
router.get('/admin', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const status = (req.query.status || '').toString().trim();
    const filter = status ? { status } : {};

    const reviews = await PackageReview.find(filter)
      .populate('user', 'name email')
      .populate('package', 'title')
      .populate('booking', 'travelDate createdAt')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching admin reviews:', error);
    res.status(500).json({ message: 'Error fetching reviews' });
  }
});

// Admin: approve/block/pending
router.patch('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status } = req.body;
    if (!['pending', 'approved', 'blocked'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const review = await PackageReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    review.status = status;
    review.updatedAt = Date.now();
    await review.save();

    await recalculatePackageRatings(review.package);

    const populated = await PackageReview.findById(review._id)
      .populate('user', 'name email')
      .populate('package', 'title')
      .populate('booking', 'travelDate createdAt');

    res.json(populated);
  } catch (error) {
    console.error('Error updating review status:', error);
    res.status(500).json({ message: 'Error updating review' });
  }
});

// Admin: delete review
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const review = await PackageReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const packageId = review.package;
    await review.deleteOne();

    await recalculatePackageRatings(packageId);

    res.json({ message: 'Review deleted' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Error deleting review' });
  }
});

module.exports = router;
