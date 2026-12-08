const router = require('express').Router();
const {
  getMyOrders,
  getVendorOrders,
  updateOrderStatus,
  getVendorCommissionSummary
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const isVendor = require('../middleware/vendorMiddleware');

router.get('/my-orders', protect, getMyOrders);
router.get('/vendor', protect, isVendor, getVendorOrders);
router.get('/vendor/commission', protect, isVendor, getVendorCommissionSummary);
router.patch('/:id/status', protect, isVendor, updateOrderStatus);

module.exports = router;