import express from 'express';
import {
  getInventory,
  getInventoryByProductId,
  updateInventory,
  adjustInventory,
} from '../controllers/inventoryController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  updateInventoryValidator,
  adjustInventoryValidator,
  productIdParamValidator,
} from '../validators/inventoryValidator.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All inventory routes require authentication and admin role
router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/', getInventory);
router.get('/:productId', productIdParamValidator, validate, getInventoryByProductId);
router.put('/:productId', updateInventoryValidator, validate, updateInventory);
router.patch('/:productId/adjust', adjustInventoryValidator, validate, adjustInventory);

export default router;

