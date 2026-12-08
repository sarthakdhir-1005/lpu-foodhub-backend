const mongoose = require('mongoose');

const ordersSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [{ name: String, price: Number, quantity: Number }],
    totalAmount: { type: Number, required: true },
    platformCommission: { type: Number, default: 0 },
    vendorEarning: { type: Number, default: 0 },
    deliveryLocation: { type: String, required: true },
    paymentMethod: { type: String, enum: ['Razorpay', 'COD'], default: 'Razorpay' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    orderStatus: {
      type: String,
      enum: ['Placed', 'Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
      default: 'Placed'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', ordersSchema);