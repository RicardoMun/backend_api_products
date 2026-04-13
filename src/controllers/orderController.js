import prisma from '../config/database.js';

// Generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
};

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item.',
      });
    }

    // Validate products and check inventory
    const productIds = items.map(item => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { inventory: true },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more products are invalid or inactive.',
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => p.id === item.productId);
      const quantity = parseInt(item.quantity);

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product with ID ${item.productId} not found.`,
        });
      }

      const availableQuantity = product.inventory 
        ? product.inventory.quantity - product.inventory.reserved
        : product.stock;
      
      if (availableQuantity < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient inventory for product ${product.name}. Available: ${availableQuantity}, Requested: ${quantity}.`,
        });
      }

      const unitPrice = product.price;
      const subtotal = unitPrice * quantity;
      totalAmount += subtotal;

      orderItems.push({
        productId: product.id,
        quantity,
        unitPrice,
        subtotal,
      });
    }

    let orderNumber = generateOrderNumber();
    let orderNumberExists = true;
    
    while (orderNumberExists) {
      const existing = await prisma.order.findUnique({
        where: { orderNumber },
      });
      if (!existing) {
        orderNumberExists = false;
      } else {
        orderNumber = generateOrderNumber();
      }
    }

    const order = await prisma.$transaction(async (tx) => {
    
      for (const item of orderItems) {
        const product = products.find(p => p.id === item.productId);
        if (product.inventory) {
          await tx.inventory.update({
            where: { productId: item.productId },
            data: {
              reserved: { increment: item.quantity },
            },
          });
        }
      }

      const newOrder = await tx.order.create({
        data: {
          userId,
          orderNumber,
          totalAmount,
          paymentMethod: paymentMethod || null,
          shippingAddress,
          status: 'PENDING',
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  sku: true,
                  category: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    const where = isAdmin ? {} : { userId };
    
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  sku: true,
                  category: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
          ...(isAdmin && {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          }),
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        orders,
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

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    const where = { id };
    if (!isAdmin) {
      where.userId = userId;
    }

    const order = await prisma.order.findFirst({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                price: true,
                sku: true,
                imageUrl: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
        ...(isAdmin && {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        }),
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    res.json({
      success: true,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`,
      });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // If cancelling, release reserved inventory
    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const inventory = await tx.inventory.findUnique({
            where: { productId: item.productId },
          });
          if (inventory) {
            await tx.inventory.update({
              where: { productId: item.productId },
              data: {
                reserved: { decrement: item.quantity },
              },
            });
          }
        }
      });
    }

    // If delivering, reduce inventory and release reserved
    if (status === 'DELIVERED' && order.status !== 'DELIVERED') {
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const inventory = await tx.inventory.findUnique({
            where: { productId: item.productId },
          });
          if (inventory) {
            await tx.inventory.update({
              where: { productId: item.productId },
              data: {
                quantity: { decrement: item.quantity },
                reserved: { decrement: item.quantity },
              },
            });
          }
          // Update product stock
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
            },
          });
        }
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                sku: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Order status updated successfully.',
      data: { order: updatedOrder },
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }
    next(error);
  }
};
