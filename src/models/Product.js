const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  sku: {
    type: String,
    unique: true,
    required: true
  },
  category: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Pre-save middleware to create inventory when product is created
productSchema.post('save', async function(doc) {
  const Inventory = mongoose.model('Inventory');

  // Check if inventory already exists for this product
  const existingInventory = await Inventory.findOne({ product: doc._id });

  if (!existingInventory) {
    await Inventory.create({ product: doc._id });
    console.log(`Inventory created for product: ${doc.name}`);
  }
});

module.exports = mongoose.model('Product', productSchema);
