import express from 'express';
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createCategoryValidator,
  updateCategoryValidator,
  categoryIdValidator,
} from '../validators/categoryValidator.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

router.get('/', getAllCategories);
router.get('/:id', categoryIdValidator, validate, getCategoryById);

// Protected routes (Admin only)
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  createCategoryValidator,
  validate,
  createCategory
);
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  updateCategoryValidator,
  validate,
  updateCategory
);
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  categoryIdValidator,
  validate,
  deleteCategory
);

export default router;

