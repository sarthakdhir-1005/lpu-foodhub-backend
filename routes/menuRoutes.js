const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const { protect } = require('../middleware/authMiddleware');
const isVendor = require('../middleware/vendorMiddleware');

// Public / Student & Vendor: Get all menu items (optional ?vendorId= filter)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.vendorId) filter.vendor = req.query.vendorId;
    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Vendor: Add a new dish
router.post('/', protect, isVendor, async (req, res) => {
  try {
    const item = await MenuItem.create({
      vendor: req.user._id,
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
      isVeg: req.body.isVeg,
      available: req.body.available ?? true,
      image: req.body.image || ''
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Vendor: Toggle stock or update dish
router.patch('/:id', protect, isVendor, async (req, res) => {
  try {
    const item = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, vendor: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Vendor: Delete dish
router.delete('/:id', protect, isVendor, async (req, res) => {
  try {
    const item = await MenuItem.findOneAndDelete({ _id: req.params.id, vendor: req.user._id });
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;