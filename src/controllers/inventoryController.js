import prisma from '../config/database.js';

export const getInventory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, lowStock } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    
    if (lowStock === 'true') {
      where.quantity = { lte: 10 };
    }

    const [inventory, total] = await Promise.all([
      prisma.inventory.findMany({
        where,
        skip,
        take: parseInt(limit),
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              category: true,
              isActive: true,
            },
          },
        },
        orderBy: {
          quantity: 'asc',
        },
      }),
      prisma.inventory.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        inventory,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getInventoryByProductId = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const inventory = await prisma.inventory.findUnique({
      where: { productId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            category: true,
            active: true,
          },
        },
      },
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found for this product.',
      });
    }

    res.json({
      success: true,
      data: { inventory },
    });
  } catch (error) {
    next(error);
  }
};

export const updateInventory = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity, reserved } = req.body;

    const updateData = {};
    if (quantity !== undefined) updateData.quantity = parseInt(quantity);
    if (reserved !== undefined) updateData.reserved = parseInt(reserved);

    const inventory = await prisma.inventory.update({
      where: { productId },
      data: updateData,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            category: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Inventory updated successfully.',
      data: { inventory },
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found for this product.',
      });
    }
    next(error);
  }
};

export const adjustInventory = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity, operation } = req.body;

    const inventory = await prisma.inventory.findUnique({
      where: { productId },
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: 'Inventory record not found for this product.',
      });
    }

    const adjustment = parseInt(quantity);
    let newQuantity = inventory.quantity;

    if (operation === 'add') {
      newQuantity += adjustment;
    } else if (operation === 'subtract') {
      newQuantity -= adjustment;
      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient inventory. Cannot subtract more than available quantity.',
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid operation. Use "add" or "subtract".',
      });
    }

    const updatedInventory = await prisma.inventory.update({
      where: { productId },
      data: { quantity: newQuantity },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            category: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Inventory adjusted successfully.',
      data: { inventory: updatedInventory },
    });
  } catch (error) {
    next(error);
  }
};

