import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  updateUserValidator,
  userIdValidator,
} from '../validators/userValidator.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all users (Admin only)
router.get('/', authorize('ADMIN'), getAllUsers);

// Get user by ID (Admin or own user)
router.get('/:id', userIdValidator, validate, getUserById);

// Update user (Admin or own user)
router.put(
  '/:id',
  updateUserValidator,
  validate,
  updateUser
);

// Delete user (Admin only)
router.delete(
  '/:id',
  authorize('ADMIN'),
  userIdValidator,
  validate,
  deleteUser
);

export default router;

