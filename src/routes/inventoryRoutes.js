const express = require('express');
const router = express.Router();
const {
  getAllInventories,
  getInventoryByProduct,
  getInventoryById,
  updateInventory,
  addStock,
  addStockByProduct,
  removeStock,
  removeStockByProduct,
  reserveStock,
  reserveStockByProduct,
  releaseReserved,
  confirmSale,
  confirmSaleByProduct,
  getLowStock,
  deleteInventory
} = require('../controllers/inventoryController');

const { protect, authorize } = require('../middleware/auth');

// Skip auth in development mode for testing
const isDev = process.env.NODE_ENV !== 'production';

// IMPORTANT: Specific routes must come BEFORE generic routes
// /product/:productId must be BEFORE /:id

// Special routes (must be first)
router.get('/reports/low-stock', isDev ? getLowStock : [protect, authorize('admin'), getLowStock]);
router.get('/product/:productId', isDev ? getInventoryByProduct : [protect, getInventoryByProduct]);
router.post('/add-stock', isDev ? addStockByProduct : [protect, authorize('admin'), addStockByProduct]);
router.post('/remove-stock', isDev ? removeStockByProduct : [protect, authorize('admin'), removeStockByProduct]);
router.post('/reservation', isDev ? reserveStockByProduct : [protect, reserveStockByProduct]);
router.post('/sold', isDev ? confirmSaleByProduct : [protect, confirmSaleByProduct]);

// Debug: log registered routes
console.log('📋 Inventory routes loaded:');
console.log('  - POST /add-stock');
console.log('  - POST /remove-stock');
console.log('  - POST /reservation');
console.log('  - POST /sold');

// Generic routes (must be last)
router.get('/', isDev ? getAllInventories : [protect, authorize('admin'), getAllInventories]);
router.get('/:id', isDev ? getInventoryById : [protect, getInventoryById]);

// Stock operations (bypass auth in development)
router.patch('/:id', isDev ? updateInventory : [protect, authorize('admin'), updateInventory]);
router.post('/:id/add-stock', isDev ? addStock : [protect, authorize('admin'), addStock]);
router.post('/:id/remove-stock', isDev ? removeStock : [protect, authorize('admin'), removeStock]);

// Reservation & Sale operations (bypass auth in development)
router.post('/:id/reserve', isDev ? reserveStock : [protect, reserveStock]);
router.post('/:id/release', isDev ? releaseReserved : [protect, releaseReserved]);
router.post('/:id/confirm-sale', isDev ? confirmSale : [protect, confirmSale]);

// Delete (bypass auth in development)
router.delete('/:id', isDev ? deleteInventory : [protect, authorize('admin'), deleteInventory]);

module.exports = router;
