import { body, param } from 'express-validator';

export const updateInventoryValidator = [
  param('productId')
    .notEmpty()
    .withMessage('Product ID is required.'),
  body('quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer.')
    .toInt(),
  body('reserved')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Reserved quantity must be a non-negative integer.')
    .toInt(),
];

export const adjustInventoryValidator = [
  param('productId')
    .notEmpty()
    .withMessage('Product ID is required.'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer.')
    .toInt(),
  body('operation')
    .isIn(['add', 'subtract'])
    .withMessage('Operation must be either "add" or "subtract".'),
];

export const productIdParamValidator = [
  param('productId')
    .notEmpty()
    .withMessage('Product ID is required.'),
];

