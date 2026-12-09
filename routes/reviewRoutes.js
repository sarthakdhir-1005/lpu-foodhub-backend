const express = require('express');
const router = express.Router();
const Review = require('../models/Review.js');
const protect = require('../middleware/authMiddleware.js');

// Sabhi reviews ya kisi dish ke reviews lana
router.get('/', async (req, res) => {
  try {
    const filter = req.query.dishId ? { dishId: req.query.dishId } : {};
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// Naya student review database mein save karna
router.post('/', protect, async (req, res) => {
  try {
    const { dishId, dishName, rating, comment } = req.body;

    if (!dishId || !dishName || !rating || !comment) {
      return res.status(400).json({ message: 'dishId, dishName, rating aur comment zaroori hain' });
    }

    const review = await Review.create({
      user: req.user._id,
      userName: req.user.name || req.user.email,
      dishId: String(dishId),
      dishName: String(dishName),
      rating: Number(rating),
      comment: String(comment).trim()
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to save review' });
  }
});

module.exports = router;