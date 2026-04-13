import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  createOrderValidator,
  updateOrderStatusValidator,
  orderIdValidator,
} from '../validators/orderValidator.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// User routes
router.post('/', createOrderValidator, validate, createOrder);
router.get('/', getOrders);
router.get('/:id', orderIdValidator, validate, getOrderById);

// Admin only route
router.patch(
  '/:id/status',
  authorize('ADMIN'),
  updateOrderStatusValidator,
  validate,
  updateOrderStatus
);

export default router;

