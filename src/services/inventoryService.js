const Inventory = require('../models/Inventory');

class InventoryService {
  /**
   * Create inventory for a product
   * @param {String} productId - Product ID
   * @param {Number} initialStock - Initial stock quantity
   */
  static async createInventory(productId, initialStock = 0) {
    try {
      const inventory = await Inventory.create({
        product: productId,
        stock: initialStock
      });
      return inventory;
    } catch (error) {
      throw new Error(`Failed to create inventory: ${error.message}`);
    }
  }

  /**
   * Check if product has enough available stock
   * @param {String} productId - Product ID
   * @param {Number} quantity - Quantity to check
   */
  static async checkAvailability(productId, quantity) {
    try {
      const inventory = await Inventory.findOne({ product: productId });
      if (!inventory) {
        throw new Error('Inventory not found');
      }
      return inventory.hasStock(quantity);
    } catch (error) {
      throw new Error(`Failed to check availability: ${error.message}`);
    }
  }

  /**
   * Reserve stock for an order
   * @param {String} productId - Product ID
   * @param {Number} quantity - Quantity to reserve
   */
  static async reserveStock(productId, quantity) {
    try {
      const inventory = await Inventory.findOne({ product: productId });
      if (!inventory) {
        throw new Error('Inventory not found');
      }
      await inventory.reserveStock(quantity);
      return inventory;
    } catch (error) {
      throw new Error(`Failed to reserve stock: ${error.message}`);
    }
  }

  /**
   * Reserve multiple products for an order
   * @param {Array} items - Array of {productId, quantity}
   */
  static async reserveMultiple(items) {
    const results = [];
    const errors = [];

    for (const item of items) {
      try {
        const inventory = await this.reserveStock(item.productId, item.quantity);
        results.push({
          productId: item.productId,
          success: true,
          inventory
        });
      } catch (error) {
        errors.push({
          productId: item.productId,
          error: error.message
        });
      }
    }

    return { results, errors };
  }

  /**
   * Confirm sale and update inventory
   * @param {String} productId - Product ID
   * @param {Number} quantity - Quantity sold
   */
  static async confirmSale(productId, quantity) {
    try {
      const inventory = await Inventory.findOne({ product: productId });
      if (!inventory) {
        throw new Error('Inventory not found');
      }
      await inventory.confirmSale(quantity);
      return inventory;
    } catch (error) {
      throw new Error(`Failed to confirm sale: ${error.message}`);
    }
  }

  /**
   * Get inventory statistics
   */
  static async getStatistics() {
    try {
      const stats = await Inventory.aggregate([
        {
          $group: {
            _id: null,
            totalStock: { $sum: '$stock' },
            totalReserved: { $sum: '$reserved' },
            totalSold: { $sum: '$soldCount' },
            totalAvailable: {
              $sum: { $subtract: ['$stock', '$reserved'] }
            },
            productCount: { $sum: 1 }
          }
        }
      ]);

      return stats[0] || {
        totalStock: 0,
        totalReserved: 0,
        totalSold: 0,
        totalAvailable: 0,
        productCount: 0
      };
    } catch (error) {
      throw new Error(`Failed to get statistics: ${error.message}`);
    }
  }

  /**
   * Get products below stock threshold
   * @param {Number} threshold - Stock threshold
   */
  static async getLowStockProducts(threshold = 10) {
    try {
      return await Inventory.getLowStock(threshold);
    } catch (error) {
      throw new Error(`Failed to get low stock products: ${error.message}`);
    }
  }
}

module.exports = InventoryService;
