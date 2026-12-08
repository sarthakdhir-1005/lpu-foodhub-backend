const express = require('express');
const router = express.Router();
const Offer = require('../models/Offer');
const { protect } = require('../middleware/authMiddleware');
const isVendor = require('../middleware/vendorMiddleware');

// Get offers (optional ?vendorId= filter)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.vendorId) filter.vendor = req.query.vendorId;
    const offers = await Offer.find(filter).sort({ createdAt: -1 });
    res.json(offers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Vendor: Create offer
router.post('/', protect, isVendor, async (req, res) => {
  try {
    const offer = await Offer.create({
      vendor: req.user._id,
      code: req.body.code,
      discount: req.body.discount,
      minOrder: req.body.minOrder || 0,
      active: req.body.active ?? true
    });
    res.status(201).json(offer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Vendor: Toggle active/pause offer
router.patch('/:id', protect, isVendor, async (req, res) => {
  try {
    const offer = await Offer.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    res.json(offer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Vendor: Delete offer
router.delete('/:id', protect, isVendor, async (req, res) => {
  try {
    const offer = await Offer.findOneAndDelete({ _id: req.params.id, vendor: req.user._id });
    if (!offer) return res.status(404).json({ message: 'Offer not found' });
    res.json({ message: 'Offer deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;