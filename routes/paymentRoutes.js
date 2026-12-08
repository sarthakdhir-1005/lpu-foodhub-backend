const router = require('express').Router();
const { createOrderAndPayment, verifyPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
router.post('/create-order', protect, createOrderAndPayment);
router.post('/verify', protect, verifyPayment);
module.exports = router;
