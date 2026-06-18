const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const auth = require('../middleware/auth');

// Create booking (public) - MUST be before auth middleware
router.post('/public', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      subject,
      message,
      packageId,
      travelDate,
      travelers,
      travelMethod,
      specialRequests
    } = req.body;

    if (!name || !email || !phone || !subject || !message || !travelDate || !travelers) {
      return res.status(400).json({
        message: 'Name, email, phone, subject, message, travelDate, and travelers are required'
      });
    }

    const travelersNumber = Number(travelers);
    if (!Number.isFinite(travelersNumber) || travelersNumber < 1) {
      return res.status(400).json({ message: 'travelers must be a positive number' });
    }

    let pkgDoc = null;
    let pkgIdToSave = undefined;

    if (packageId) {
      pkgDoc = await Package.findById(packageId);
      if (!pkgDoc) {
        return res.status(404).json({ message: 'Package not found' });
      }
      pkgIdToSave = pkgDoc._id;
    }

    // If user is logged-in, associate booking with their account.
    // This endpoint remains public, but will link bookings when a valid token is present.
    let userIdToSave;
    const token = req.header('x-auth-token');
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        userIdToSave = decoded?.userId || decoded?.user?.id || decoded?.user?.userId;
      } catch (e) {
        userIdToSave = undefined;
      }
    }

    const booking = new Booking({
      user: userIdToSave,
      package: pkgIdToSave,
      subject: subject || '',
      message: message || '',
      travelers: travelersNumber,
      travelDate: travelDate,
      travelMethod: travelMethod || '',
      specialRequests: specialRequests || '',
      totalAmount: pkgDoc ? (pkgDoc.price || 0) * travelersNumber : 0,
      contactInfo: {
        name,
        email,
        phone
      }
    });

    const savedBooking = await booking.save();

    res.status(201).json({
      message: 'Booking submitted successfully',
      booking: savedBooking
    });
  } catch (error) {
    console.error('Error creating public booking:', error);
    res.status(500).json({ message: 'Error creating booking' });
  }
});

// Test endpoint - no auth required
router.get('/test', (req, res) => {
  console.log('[Bookings] Test endpoint called');
  res.json({ message: 'Bookings API is working', timestamp: new Date() });
});

// Debug endpoint - check user bookings without auth
router.get('/debug/:email', async (req, res) => {
  try {
    const email = req.params.email;
    console.log('[Bookings] Debug endpoint called for email:', email);
    
    // Find user by email
    const User = require('../models/User');
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('[Bookings] Debug - User found:', user._id);
    
    // Find bookings for this user
    const bookings = await Booking.find({ user: user._id })
      .populate('package', 'title image price')
      .sort({ createdAt: -1 });
    
    console.log('[Bookings] Debug - Found bookings:', bookings.length);
    
    res.json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name || user.fullName
      },
      bookingsCount: bookings.length,
      bookings: bookings
    });
  } catch (error) {
    console.error('[Bookings] Debug error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Count endpoint - no auth required for debugging
router.get('/count', async (req, res) => {
  try {
    console.log('[Bookings] Count endpoint called');
    const totalBookings = await Booking.countDocuments();
    const bookingsWithUser = await Booking.countDocuments({ user: { $exists: true, $ne: null } });
    const bookingsWithoutUser = await Booking.countDocuments({ user: { $in: [null, undefined] } });
    
    console.log('[Bookings] Total bookings:', totalBookings);
    console.log('[Bookings] With user:', bookingsWithUser);
    console.log('[Bookings] Without user:', bookingsWithoutUser);
    
    res.json({
      totalBookings,
      bookingsWithUser,
      bookingsWithoutUser,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('[Bookings] Error in count endpoint:', error);
    res.status(500).json({ error: error.message });
  }
});

// Apply auth middleware to all routes below this point
router.use(auth);

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const bookingData = new Booking({
      ...req.body,
      user: req.user._id
    });
    
    // Get package details for total amount
    const package = await Package.findById(req.body.package);
    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }
    
    bookingData.totalAmount = package.price * req.body.travelers;
    
    const savedBooking = await bookingData.save();
    
    // Populate user and package details
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('user', 'name email')
      .populate('package', 'title');
    
    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Error creating booking' });
  }
});

// Get all bookings (admin only) - MUST be before /me and /:id routes
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('package', 'title')
      .sort({ createdAt: -1 });
    
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
});

// Debug endpoint - check user bookings without auth
router.get('/debug/:email', async (req, res) => {
  try {
    const email = req.params.email;
    console.log('[Bookings] Debug endpoint called for email:', email);
    
    // Find user by email
    const User = require('../models/User');
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('[Bookings] Debug - User found:', user._id);
    
    // Find bookings for this user
    const bookings = await Booking.find({ user: user._id })
      .populate('package', 'title image price')
      .sort({ createdAt: -1 });
    
    console.log('[Bookings] Debug - Found bookings:', bookings.length);
    
    res.json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name || user.fullName
      },
      bookingsCount: bookings.length,
      bookings: bookings
    });
  } catch (error) {
    console.error('[Bookings] Debug error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get current user info - for debugging
router.get('/user-info', auth, async (req, res) => {
  try {
    console.log('[Bookings] user-info route called');
    console.log('[Bookings] req.user:', req.user);
    
    if (!req.user || !req.user._id) {
      console.error('[Bookings] user-info: No user ID found');
      return res.status(401).json({ message: 'Unauthorized: User ID not found' });
    }
    
    res.json({
      user: {
        _id: req.user._id,
        email: req.user.email,
        name: req.user.name || req.user.fullName,
        phone: req.user.phone || req.user.mobile
      },
      timestamp: new Date()
    });
  } catch (error) {
    console.error('[Bookings] Error in user-info:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get bookings for current logged-in user - MUST be before /:id route
router.get('/me', auth, async (req, res) => {
  try {
    console.log('[Bookings] /me route called');
    console.log('[Bookings] req.user:', req.user);
    console.log('[Bookings] req.user._id:', req.user?._id);
    console.log('[Bookings] req.user.id:', req.user?.id);
    
    if (!req.user || !req.user._id) {
      console.error('[Bookings] /me: No user ID found in request. User:', req.user);
      return res.status(401).json({ message: 'Unauthorized: User ID not found' });
    }
    
    const userId = req.user._id;
    console.log('[Bookings] Fetching bookings for user:', userId);
    
    // Check if Booking model is working
    console.log('[Bookings] Booking model:', typeof Booking);
    
    const bookings = await Booking.find({ user: userId })
      .populate('package', 'title image price')
      .sort({ createdAt: -1 });

    console.log('[Bookings] Found bookings:', bookings.length);
    console.log('[Bookings] Bookings data:', JSON.stringify(bookings, null, 2));
    
    res.json(bookings);
  } catch (error) {
    console.error('[Bookings] Error fetching my bookings:', error);
    console.error('[Bookings] Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Error fetching bookings', 
      error: error.message,
      stack: error.stack 
    });
  }
});

// Link previously created bookings to the logged-in user (best-effort repair)
router.post('/link-mine', auth, async (req, res) => {
  try {
    const email = (req.user.email || '').toLowerCase().trim();
    const phone = (req.user.phone || '').toString().trim();
    const userId = req.user._id;

    console.log('[Bookings] link-mine called for user:', userId, 'email:', email, 'phone:', phone);

    // Build the $or conditions dynamically
    const orConditions = [];
    if (email) {
      orConditions.push({ 'contactInfo.email': { $regex: new RegExp('^' + email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') } });
    }
    if (phone) {
      // Match phone with or without country code
      orConditions.push({ 'contactInfo.phone': { $regex: new RegExp(phone.replace(/\D/g, '') + '$') } });
    }

    if (orConditions.length === 0) {
      console.log('[Bookings] link-mine: No email or phone to match');
      return res.json({ message: 'No email or phone to match', matched: 0, modified: 0 });
    }

    // Find bookings with no user OR different user, matching by email/phone
    const filter = {
      $or: [
        { user: null },
        { user: { $exists: false } }
      ],
      $and: [{ $or: orConditions }]
    };

    console.log('[Bookings] link-mine filter:', JSON.stringify(filter));

    // First, find what would be matched
    const toMatch = await Booking.find(filter);
    console.log('[Bookings] link-mine found bookings to link:', toMatch.length);
    console.log('[Bookings] link-mine matching IDs:', toMatch.map(b => b._id.toString()));

    const result = await Booking.updateMany(filter, { $set: { user: userId } });

    const response = {
      message: 'Booking link completed',
      matched: result.matchedCount ?? result.n ?? 0,
      modified: result.modifiedCount ?? result.nModified ?? 0
    };
    console.log('[Bookings] link-mine result:', response);

    res.json(response);
  } catch (error) {
    console.error('[Bookings] Error linking bookings:', error);
    res.status(500).json({ message: 'Error linking bookings', error: error.message });
  }
});

// Get user bookings - MUST be before /:id route
router.get('/user/:userId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.userId) {
      return res.status(403).json({ message: 'Not authorized to access these bookings' });
    }

    const bookings = await Booking.find({ user: req.params.userId })
      .populate('package', 'title image price')
      .sort({ createdAt: -1 });
    
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
});

// Get booking by ID - MUST be AFTER all specific routes like /me, /user/:userId
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    
    // Prevent "me" from being treated as an ObjectId
    if (id === 'me') {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }
    
    console.log('[Bookings] Fetching booking by ID:', id);
    const booking = await Booking.findById(id)
      .populate('user', 'name email')
      .populate('package', 'title price');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json(booking);
  } catch (error) {
    console.error('[Bookings] Error fetching booking:', error);
    res.status(500).json({ message: 'Error fetching booking', error: error.message });
  }
});

// Update booking status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('user', 'name email').populate('package', 'title');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json(booking);
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ message: 'Error updating booking status' });
  }
});

// Update booking (admin only)
router.patch('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const allowed = [
      'status',
      'paymentStatus',
      'travelDate',
      'travelers',
      'subject',
      'message',
      'travelMethod',
      'specialRequests',
      'contactInfo'
    ];

    const update = {};
    for (const k of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, k)) {
        update[k] = req.body[k];
      }
    }

    update.updatedAt = Date.now();

    // If travelers is being updated and booking has a package, recompute totalAmount
    let shouldRecalc = Object.prototype.hasOwnProperty.call(update, 'travelers');
    const existing = await Booking.findById(req.params.id).populate('package', 'price');
    if (!existing) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (shouldRecalc && existing.package) {
      const travelersNumber = Number(update.travelers);
      if (!Number.isFinite(travelersNumber) || travelersNumber < 1) {
        return res.status(400).json({ message: 'travelers must be a positive number' });
      }
      const price = existing.package?.price || 0;
      update.totalAmount = price * travelersNumber;
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .populate('user', 'name email')
      .populate('package', 'title');

    res.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ message: 'Error updating booking' });
  }
});

// Delete booking (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ message: 'Booking deleted' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ message: 'Error deleting booking' });
  }
});

module.exports = router;
