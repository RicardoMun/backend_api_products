import { body, param } from 'express-validator';

export const createOrderValidator = [
  body('shippingAddress')
    .trim()
    .notEmpty()
    .withMessage('Shipping address is required.')
    .isLength({ min: 10, max: 500 })
    .withMessage('Shipping address must be between 10 and 500 characters.'),
  body('paymentMethod')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Payment method must not exceed 50 characters.'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item.'),
  body('items.*.productId')
    .notEmpty()
    .withMessage('Product ID is required for each item.'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer for each item.')
    .toInt(),
];

export const updateOrderStatusValidator = [
  param('id')
    .notEmpty()
    .withMessage('Order ID is required.'),
  body('status')
    .isIn(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
    .withMessage('Invalid order status.'),
];

export const orderIdValidator = [
  param('id')
    .notEmpty()
    .withMessage('Order ID is required.'),
];
