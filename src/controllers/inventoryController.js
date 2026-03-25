const Inventory = require('../models/Inventory');
const Product = require('../models/Product');

// @desc    Get all inventories
// @route   GET /api/inventory
// @access  Private/Admin
exports.getAllInventories = async (req, res) => {
  try {
    const { page = 1, limit = 100, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const inventories = await Inventory.find()
      .populate('product')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Inventory.countDocuments();

    res.json({
      success: true,
      data: inventories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get inventory by product ID
// @route   GET /api/inventory/product/:productId
// @access  Private
exports.getInventoryByProduct = async (req, res) => {
  try {
    console.log('🔍 getInventoryByProduct called with productId:', req.params.productId);
    const inventory = await Inventory.findOne({ product: req.params.productId })
      .populate('product');
    console.log('📦 Found inventory:', inventory ? inventory._id : 'null');

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found for this product'
      });
    }

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get inventory by ID
// @route   GET /api/inventory/:id
// @access  Private
exports.getInventoryById = async (req, res) => {
  try {
    const inventory = await Inventory.findById(req.params.id)
      .populate('product');

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update inventory stock
// @route   PATCH /api/inventory/:id
// @access  Private/Admin
exports.updateInventory = async (req, res) => {
  try {
    const { stock, reserved } = req.body;

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    if (stock !== undefined) {
      if (stock < 0) {
        return res.status(400).json({
          success: false,
          message: 'Stock cannot be negative'
        });
      }
      inventory.stock = stock;
    }

    if (reserved !== undefined) {
      if (reserved < 0) {
        return res.status(400).json({
          success: false,
          message: 'Reserved cannot be negative'
        });
      }
      if (reserved > inventory.stock) {
        return res.status(400).json({
          success: false,
          message: 'Reserved cannot exceed stock'
        });
      }
      inventory.reserved = reserved;
    }

    await inventory.save();

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add stock to inventory
// @route   POST /api/inventory/:id/add-stock
// @access  Private/Admin
exports.addStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    inventory.stock += quantity;
    await inventory.save();

    res.json({
      success: true,
      data: inventory,
      message: `Added ${quantity} units to inventory`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remove stock from inventory
// @route   POST /api/inventory/:id/remove-stock
// @access  Private/Admin
exports.removeStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    if (inventory.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock to remove'
      });
    }

    inventory.stock -= quantity;
    await inventory.save();

    res.json({
      success: true,
      data: inventory,
      message: `Removed ${quantity} units from inventory`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reserve stock
// @route   POST /api/inventory/:id/reserve
// @access  Private
exports.reserveStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    await inventory.reserveStock(quantity);

    res.json({
      success: true,
      data: inventory,
      message: `Reserved ${quantity} units`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Release reserved stock
// @route   POST /api/inventory/:id/release
// @access  Private
exports.releaseReserved = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    await inventory.releaseReserved(quantity);

    res.json({
      success: true,
      data: inventory,
      message: `Released ${quantity} units from reservation`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Confirm sale
// @route   POST /api/inventory/:id/confirm-sale
// @access  Private
exports.confirmSale = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    await inventory.confirmSale(quantity);

    res.json({
      success: true,
      data: inventory,
      message: `Confirmed sale of ${quantity} units`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get low stock items
// @route   GET /api/inventory/reports/low-stock
// @access  Private/Admin
exports.getLowStock = async (req, res) => {
  try {
    const { threshold = 10 } = req.query;

    const lowStockItems = await Inventory.getLowStock(parseInt(threshold));

    res.json({
      success: true,
      data: lowStockItems,
      count: lowStockItems.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete inventory
// @route   DELETE /api/inventory/:id
// @access  Private/Admin
exports.deleteInventory = async (req, res) => {
  try {
    const inventory = await Inventory.findByIdAndDelete(req.params.id);

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found'
      });
    }

    res.json({
      success: true,
      message: 'Inventory deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add stock by product ID
// @route   POST /api/inventory/add-stock
// @access  Private/Admin
// Body: { product: ObjectId, quantity: Number }
exports.addStockByProduct = async (req, res) => {
  try {
    const { product, quantity } = req.body;

    // Validate product
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate quantity
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    // Find inventory by product
    let inventory = await Inventory.findOne({ product });

    // If inventory doesn't exist, create it
    if (!inventory) {
      inventory = await Inventory.create({ product, stock: quantity });
      await inventory.populate('product');
      return res.status(201).json({
        success: true,
        data: inventory,
        message: `Created inventory with ${quantity} units`
      });
    }

    // Add stock
    inventory.stock += quantity;
    await inventory.save();
    await inventory.populate('product');

    res.json({
      success: true,
      data: inventory,
      message: `Added ${quantity} units. New stock: ${inventory.stock}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remove stock by product ID
// @route   POST /api/inventory/remove-stock
// @access  Private/Admin
// Body: { product: ObjectId, quantity: Number }
exports.removeStockByProduct = async (req, res) => {
  try {
    const { product, quantity } = req.body;

    // Validate product
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate quantity
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    // Find inventory by product
    const inventory = await Inventory.findOne({ product });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found for this product'
      });
    }

    // Check if enough stock
    if (inventory.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Current: ${inventory.stock}, Requested: ${quantity}`
      });
    }

    // Remove stock
    inventory.stock -= quantity;
    await inventory.save();
    await inventory.populate('product');

    res.json({
      success: true,
      data: inventory,
      message: `Removed ${quantity} units. New stock: ${inventory.stock}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reserve stock by product ID (decrease stock, increase reserved)
// @route   POST /api/inventory/reservation
// @access  Private
// Body: { product: ObjectId, quantity: Number }
exports.reserveStockByProduct = async (req, res) => {
  try {
    const { product, quantity } = req.body;

    // Validate product
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate quantity
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    // Find inventory by product
    const inventory = await Inventory.findOne({ product });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found for this product'
      });
    }

    // Check if enough stock available
    const availableStock = inventory.stock - inventory.reserved;
    if (availableStock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient available stock. Available: ${availableStock}, Requested: ${quantity}`
      });
    }

    // Reserve stock: decrease stock, increase reserved
    inventory.stock -= quantity;
    inventory.reserved += quantity;
    await inventory.save();
    await inventory.populate('product');

    res.json({
      success: true,
      data: inventory,
      message: `Reserved ${quantity} units. Stock: ${inventory.stock}, Reserved: ${inventory.reserved}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Confirm sale by product ID (decrease reservation, increase soldCount)
// @route   POST /api/inventory/sold
// @access  Private
// Body: { product: ObjectId, quantity: Number }
exports.confirmSaleByProduct = async (req, res) => {
  try {
    const { product, quantity } = req.body;

    // Validate product
    if (!product) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate quantity
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    // Find inventory by product
    const inventory = await Inventory.findOne({ product });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory not found for this product'
      });
    }

    // Check if enough reserved stock
    if (inventory.reserved < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient reserved stock. Reserved: ${inventory.reserved}, Requested: ${quantity}`
      });
    }

    // Confirm sale: decrease reservation, increase soldCount
    inventory.reserved -= quantity;
    inventory.soldCount += quantity;
    await inventory.save();
    await inventory.populate('product');

    res.json({
      success: true,
      data: inventory,
      message: `Sold ${quantity} units. Reserved: ${inventory.reserved}, Sold: ${inventory.soldCount}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
