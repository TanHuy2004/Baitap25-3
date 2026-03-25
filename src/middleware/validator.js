// Validation middleware for inventory operations

exports.validateInventoryUpdate = (req, res, next) => {
  const { stock, reserved } = req.body;

  if (stock !== undefined && (typeof stock !== 'number' || stock < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Stock must be a non-negative number'
    });
  }

  if (reserved !== undefined && (typeof reserved !== 'number' || reserved < 0)) {
    return res.status(400).json({
      success: false,
      message: 'Reserved must be a non-negative number'
    });
  }

  next();
};

exports.validateQuantity = (req, res, next) => {
  const { quantity } = req.body;

  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be a positive number'
    });
  }

  next();
};

exports.validateProduct = (req, res, next) => {
  const { name, price, sku } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Product name is required'
    });
  }

  if (!price || typeof price !== 'number' || price < 0) {
    return res.status(400).json({
      success: false,
      message: 'Price must be a non-negative number'
    });
  }

  if (!sku || typeof sku !== 'string' || sku.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'SKU is required'
    });
  }

  next();
};
