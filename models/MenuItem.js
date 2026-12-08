const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    category: {
      type: String,
      enum: ['Snacks', 'Meals', 'Beverages', 'Combos'],
      default: 'Snacks'
    },
    isVeg: { type: Boolean, default: true },
    available: { type: Boolean, default: true },
    image: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);