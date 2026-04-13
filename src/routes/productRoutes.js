import express from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createProductValidator,
  updateProductValidator,
  productIdValidator,
} from '../validators/productValidator.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', getAllProducts);
router.get('/:id', productIdValidator, validate, getProductById);

// Protected routes (Admin only)
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  createProductValidator,
  validate,
  createProduct
);
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  updateProductValidator,
  validate,
  updateProduct
);
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  productIdValidator,
  validate,
  deleteProduct
);

export default router;

