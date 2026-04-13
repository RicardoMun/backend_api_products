import { body, param } from 'express-validator';

export const createProductValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required.')
    .isLength({ min: 2, max: 200 })
    .withMessage('Product name must be between 2 and 200 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required.')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Product description must be between 10 and 2000 characters.'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number.')
    .toFloat(),
  body('categoryId')
    .notEmpty()
    .withMessage('Category ID is required.'),
  body('sku')
    .trim()
    .notEmpty()
    .withMessage('SKU is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('SKU must be between 2 and 50 characters.'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer.')
    .toInt(),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Image URL must be a valid URL.'),
  body('initialQuantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Initial quantity must be a non-negative integer.')
    .toInt(),
];

export const updateProductValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required.'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Product name must be between 2 and 200 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Product description must be between 10 and 2000 characters.'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number.')
    .toFloat(),
  body('categoryId')
    .optional()
    .notEmpty()
    .withMessage('Category ID cannot be empty if provided.'),
  body('sku')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('SKU must be between 2 and 50 characters.'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer.')
    .toInt(),
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Image URL must be a valid URL.'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value.')
    .toBoolean(),
];

export const productIdValidator = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required.'),
];
