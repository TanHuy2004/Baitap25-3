const express = require('express');
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const { protect, authorize } = require('../middleware/auth');

// Skip auth in development mode for testing
const isDev = process.env.NODE_ENV !== 'production';

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Admin only routes (bypass auth in development)
router.post('/', isDev ? createProduct : [protect, authorize('admin'), createProduct]);
router.patch('/:id', isDev ? updateProduct : [protect, authorize('admin'), updateProduct]);
router.delete('/:id', isDev ? deleteProduct : [protect, authorize('admin'), deleteProduct]);

module.exports = router;
