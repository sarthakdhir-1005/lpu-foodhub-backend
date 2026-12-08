const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

const COMMISSION_RATE = 0.1; // 10% platform commission

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const getCommissionSplit = (amount) => {
  const numericAmount = Number(amount) || 0;
  const platformCommission = Number((numericAmount * COMMISSION_RATE).toFixed(2));
  const vendorEarning = Number((numericAmount - platformCommission).toFixed(2));
  return { platformCommission, vendorEarning };
};

exports.createOrderAndPayment = async (req, res) => {
  try {
    const { items, totalAmount, deliveryLocation, paymentMethod, vendorId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const { platformCommission, vendorEarning } = getCommissionSplit(totalAmount);
    const resolvedVendor =
      vendorId || (items[0] && (items[0].vendor || items[0].vendorId)) || undefined;

    if (paymentMethod === 'COD') {
      const order = await Order.create({
        user: req.user._id,
        vendor: resolvedVendor,
        items,
        totalAmount,
        platformCommission,
        vendorEarning,
        deliveryLocation,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        orderStatus: 'Placed'
      });

      return res.status(201).json({ message: 'COD order placed', order });
    }

    const rzpOrder = await razorpay.orders.create({
      amount: Math.round(Number(totalAmount) * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    });

    const order = await Order.create({
      user: req.user._id,
      vendor: resolvedVendor,
      items,
      totalAmount,
      platformCommission,
      vendorEarning,
      deliveryLocation,
      paymentMethod: paymentMethod || 'Razorpay',
      paymentStatus: 'Pending',
      orderStatus: 'Placed',
      razorpayOrderId: rzpOrder.id
    });

    res.status(201).json({
      order,
      razorpayOrder: rzpOrder,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Order.findByIdAndUpdate(orderId, { paymentStatus: 'Failed' });
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus: 'Paid',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id
      },
      { new: true }
    );

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};