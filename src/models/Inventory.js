const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true
  },
  stock: {
    type: Number,
    default: 0,
    min: 0
  },
  reserved: {
    type: Number,
    default: 0,
    min: 0
  },
  soldCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Index for faster queries
inventorySchema.index({ product: 1 });
inventorySchema.index({ stock: 1 });

// Virtual for available stock
inventorySchema.virtual('available').get(function() {
  return this.stock - this.reserved;
});

// Instance method to check if stock is available
inventorySchema.methods.hasStock = function(quantity) {
  return (this.stock - this.reserved) >= quantity;
};

// Instance method to reserve stock
inventorySchema.methods.reserveStock = function(quantity) {
  if (!this.hasStock(quantity)) {
    throw new Error('Insufficient stock available');
  }
  this.reserved += quantity;
  return this.save();
};

// Instance method to release reserved stock
inventorySchema.methods.releaseReserved = function(quantity) {
  if (this.reserved < quantity) {
    throw new Error('Cannot release more than reserved');
  }
  this.reserved -= quantity;
  return this.save();
};

// Instance method to confirm sale (move from reserved to sold)
inventorySchema.methods.confirmSale = function(quantity) {
  if (this.reserved < quantity) {
    throw new Error('Cannot sell more than reserved');
  }
  this.reserved -= quantity;
  this.stock -= quantity;
  this.soldCount += quantity;
  return this.save();
};

// Static method to get low stock items
inventorySchema.statics.getLowStock = function(threshold = 10) {
  return this.find({ stock: { $lt: threshold } })
    .populate('product')
    .exec();
};

module.exports = mongoose.model('Inventory', inventorySchema);
