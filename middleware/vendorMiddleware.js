const isVendor = (req, res, next) => {
  if (req.user && req.user.role === 'vendor') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied: Vendor account required' });
};

module.exports = isVendor;