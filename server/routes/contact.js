const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const auth = require('../middleware/auth');

// Get all contacts (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ message: 'Error fetching contacts' });
  }
});

// Get single contact (admin only)
router.get('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    res.json(contact);
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ message: 'Error fetching contact' });
  }
});

// Create new contact (public)
router.post('/', async (req, res) => {
  try {
    console.log('Contact request received:', req.body);
    
    const { 
      name, 
      email, 
      phone, 
      subject, 
      message, 
      packageId, 
      travelDate, 
      travelers, 
      specialRequests, 
      priority 
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !subject || !message) {
      console.log('Validation failed: Missing required fields');
      return res.status(400).json({ 
        message: 'Name, email, phone, subject, and message are required' 
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Validation failed: Invalid email format');
      return res.status(400).json({ 
        message: 'Please provide a valid email address' 
      });
    }

    console.log('Creating contact with data:', { name, email, phone, subject, message, packageId, travelDate, travelers, specialRequests, priority });

    const contact = new Contact({
      name,
      email,
      phone: phone || '',
      subject,
      message,
      packageId: packageId || '',
      travelDate: travelDate || '',
      travelers: travelers || 1,
      specialRequests: specialRequests || '',
      priority: priority || 'medium'
    });

    const savedContact = await contact.save();
    console.log('Contact saved successfully:', savedContact);

    res.status(201).json({
      message: 'Contact form submitted successfully',
      contact: {
        id: savedContact._id,
        name: savedContact.name,
        email: savedContact.email,
        phone: savedContact.phone,
        subject: savedContact.subject,
        message: savedContact.message,
        packageId: savedContact.packageId,
        travelDate: savedContact.travelDate,
        travelers: savedContact.travelers,
        specialRequests: savedContact.specialRequests,
        priority: savedContact.priority,
        status: savedContact.status,
        createdAt: savedContact.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(500).json({ 
      message: 'Error submitting contact form',
      error: error.message 
    });
  }
});

// Update contact (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const updates = { ...req.body, updatedAt: Date.now() };

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json({
      message: 'Contact updated successfully',
      contact
    });
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ message: 'Error updating contact' });
  }
});

// Update contact status (admin only)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { status } = req.body;
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    res.json({
      message: 'Contact status updated successfully',
      contact
    });
  } catch (error) {
    console.error('Error updating contact status:', error);
    res.status(500).json({ message: 'Error updating contact status' });
  }
});

// Delete contact (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    res.json({
      message: 'Contact deleted successfully',
      contact
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ message: 'Error deleting contact' });
  }
});

module.exports = router;
