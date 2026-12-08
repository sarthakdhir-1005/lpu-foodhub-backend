const Order = require('../models/Order');

const COMMISSION_RATE = 0.1; // 10% platform commission

// Student: Get logged-in user's orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Vendor: Get orders for this vendor (plus legacy orders if vendor field isn't set yet)
exports.getVendorOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ vendor: req.user._id }, { vendor: { $exists: false } }, { vendor: null }]
    })
      .populate('user', 'name email hostelOrBlock')
      .sort({ createdAt: -1 });

    const enriched = orders.map((o) => {
      const commission =
        typeof o.platformCommission === 'number' && o.platformCommission > 0
          ? o.platformCommission
          : Number((o.totalAmount * COMMISSION_RATE).toFixed(2));
      const earning =
        typeof o.vendorEarning === 'number' && o.vendorEarning > 0
          ? o.vendorEarning
          : Number((o.totalAmount - commission).toFixed(2));

      return {
        ...o.toObject(),
        platformCommission: commission,
        vendorEarning: earning
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Vendor: Update order status & lock commission/earning when completed
exports.updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = ['Placed', 'Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
    const { status, orderStatus } = req.body;
    const nextStatus = status || orderStatus;

    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.vendor && order.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    if (!order.vendor) {
      order.vendor = req.user._id;
    }

    order.orderStatus = nextStatus;

    const commission = Number((order.totalAmount * COMMISSION_RATE).toFixed(2));
    const earning = Number((order.totalAmount - commission).toFixed(2));
    order.platformCommission = commission;
    order.vendorEarning = earning;

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Vendor: Commission & payout summary
exports.getVendorCommissionSummary = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ vendor: req.user._id }, { vendor: { $exists: false } }, { vendor: null }],
      orderStatus: { $ne: 'Cancelled' }
    });

    let grossSales = 0;
    let totalCommission = 0;
    let netVendorPayout = 0;

    for (const o of orders) {
      const comm = Number((o.totalAmount * COMMISSION_RATE).toFixed(2));
      const earn = Number((o.totalAmount - comm).toFixed(2));
      grossSales += o.totalAmount || 0;
      totalCommission += comm;
      netVendorPayout += earn;
    }

    res.json({
      commissionRatePercent: COMMISSION_RATE * 100,
      totalOrders: orders.length,
      grossSales: Number(grossSales.toFixed(2)),
      platformCommission: Number(totalCommission.toFixed(2)),
      vendorPayout: Number(netVendorPayout.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};