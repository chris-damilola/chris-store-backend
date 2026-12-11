import mongoose from "mongoose";
import Product from "../models/product.js";
import Order from "../models/order.js";

// Create a new order
export const createOrder = async (req, res) => {
  try {
    const { items, customerName, customerPhone, deliveryAddress } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart must contain at least one product.",
      });
    }

    // Validate customer details
    // Validate customer name
    if (
      typeof customerName !== "string" ||
      customerName.trim().length < 2 ||
      customerName.trim().length > 80
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer name must be between 2 and 80 characters.",
      });
    }

    // Validate customer phone number
    if (
      typeof customerPhone !== "string" ||
      !/^\+?[0-9\s()-]{7,20}$/.test(customerPhone.trim()) ||
      customerPhone.replace(/\D/g, "").length < 7
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid customer phone number.",
      });
    }

    // Validate delivery address if provided
    if (deliveryAddress !== undefined && typeof deliveryAddress !== "string") {
      return res.status(400).json({
        success: false,
        message: "Delivery address must be a string.",
      });
    }

    // Validate and consolidate duplicate cart items
    const consolidatedItems = new Map();

    for (const item of items) {
      if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
        return res.status(400).json({
          success: false,
          message: "One or more product IDs are invalid.",
        });
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "Product quantities must be positive whole numbers.",
        });
      }

      const size = item.selectedSize ?? "";
      const color = item.selectedColor ?? "";

      if (typeof size !== "string" || typeof color !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid size or colour selection.",
        });
      }

      const normalizedSize = size.trim();
      const normalizedColor = color.trim();

      const key = `${item.productId}:${JSON.stringify([
        normalizedSize,
        normalizedColor,
      ])}`;

      const existing = consolidatedItems.get(key);

      if (existing) {
        existing.quantity += item.quantity;
      } else {
        consolidatedItems.set(key, {
          productId: item.productId,
          selectedSize: normalizedSize,
          selectedColor: normalizedColor,
          quantity: item.quantity,
        });
      }
    }

    const orderItems = [];
    let subtotal = 0;
    let totalItems = 0;

    // Validate each product against the database
    for (const item of consolidatedItems.values()) {
      const product = await Product.findOne({
        _id: item.productId,
        status: "active",
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "One or more products are unavailable.",
        });
      }

      // Validate selected size
      const availableSizes = product.sizes || [];

      if (availableSizes.length > 0) {
        if (!item.selectedSize) {
          return res.status(400).json({
            success: false,
            message: `Please select a size for ${product.name}.`,
          });
        }

        if (!availableSizes.includes(item.selectedSize)) {
          return res.status(400).json({
            success: false,
            message: `The selected size is not available for ${product.name}.`,
          });
        }
      } else if (item.selectedSize) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not support size selection.`,
        });
      }

      // Validate selected colour
      const availableColors = product.colors || [];

      if (availableColors.length > 0) {
        if (!item.selectedColor) {
          return res.status(400).json({
            success: false,
            message: `Please select a colour for ${product.name}.`,
          });
        }

        if (!availableColors.includes(item.selectedColor)) {
          return res.status(400).json({
            success: false,
            message: `The selected colour is not available for ${product.name}.`,
          });
        }
      } else if (item.selectedColor) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not support colour selection.`,
        });
      }

      // Check general product stock
      const availableStock = product.stock;

      if (item.quantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available quantity: ${availableStock}.`,
        });
      }

      // Calculate item subtotal using database price
      const itemSubtotal = product.price * item.quantity;

      orderItems.push({
        productId: product._id,
        name: product.name,
        image: product.images?.[0]?.url || "",
        price: product.price,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      });

      subtotal += itemSubtotal;
      totalItems += item.quantity;
    }

    // Create order
    const order = await Order.create({
      items: orderItems,
      totalItems,
      subtotal,
      totalAmount: subtotal,
      customerName: customerName?.trim() || "",
      customerPhone: customerPhone?.trim() || "",
      deliveryAddress: deliveryAddress?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating your order.",
    });
  }
};

// Get all orders (Admin only)
export const getAllOrders = async (req, res) => {
  try {
    // Pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    const skip = (page - 1) * limit;

    // Query parameters
    const { status, paymentStatus, search } = req.query;

    // MongoDB filter
    const filter = {};

    // Validate and filter by order status
    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "completed",
      "cancelled",
    ];

    if (status) {
      if (typeof status !== "string" || !allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      filter.status = status;
    }

    // Validate and filter by payment status
    const allowedPaymentStatuses = ["paid", "unpaid"];

    if (paymentStatus) {
      if (
        typeof paymentStatus !== "string" ||
        !allowedPaymentStatuses.includes(paymentStatus)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status.",
        });
      }

      filter.paymentStatus = paymentStatus;
    }

    // Search by order number, customer name or phone
    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search parameter.",
        });
      }

      const searchTerm = search.trim();

      if (searchTerm.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search term is too long.",
        });
      }

      if (searchTerm) {
        // Escape special regex characters
        const safeSearch = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
          {
            orderNumber: {
              $regex: safeSearch,
              $options: "i",
            },
          },
          {
            customerName: {
              $regex: safeSearch,
              $options: "i",
            },
          },
          {
            customerPhone: {
              $regex: safeSearch,
              $options: "i",
            },
          },
        ];
      }
    }

    // Retrieve matching orders and total count
    const [orders, total, statistics] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),

      Order.countDocuments(filter),

      Order.aggregate([
        {
          $group: {
            _id: null,

            totalOrders: {
              $sum: 1,
            },

            pendingOrders: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
              },
            },

            completedOrders: {
              $sum: {
                $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
              },
            },

            totalRevenue: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$paymentStatus", "paid"] },
                      { $ne: ["$status", "cancelled"] },
                    ],
                  },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const orderStatistics = statistics[0] || {
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalRevenue: 0,
    };

    return res.status(200).json({
      success: true,
      count: orders.length,
      total,

      statistics: orderStatistics,

      pagination: {
        currentPage: page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },

      data: orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving orders.",
    });
  }
};

// Get a single order (Admin only)
export const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get single order error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving the order.",
    });
  }
};

// Confirm an order and deduct general inventory (Admin only)
export const confirmOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let confirmedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (order.status !== "pending") {
        const error = new Error("Only pending orders can be confirmed.");
        error.statusCode = 400;
        throw error;
      }

      // Deduct general stock for every ordered product
      for (const item of order.items) {
        const result = await Product.updateOne(
          {
            _id: item.productId,
            status: "active",
            stock: { $gte: item.quantity },
          },
          {
            $inc: {
              stock: -item.quantity,
            },
          },
          { session },
        );

        if (result.modifiedCount !== 1) {
          const error = new Error(
            `Insufficient stock or unavailable product: ${item.name}.`,
          );

          error.statusCode = 400;
          throw error;
        }
      }

      // Update order status after successful stock deductions
      order.status = "confirmed";

      await order.save({ session });

      confirmedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order confirmed and inventory updated successfully.",
      data: confirmedOrder,
    });
  } catch (error) {
    console.error("Confirm order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Something went wrong while confirming the order.",
    });
  } finally {
    await session.endSession();
  }
};

// Cancel an order and restore inventory when necessary (Admin only)
export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (order.status === "cancelled") {
        const error = new Error("This order has already been cancelled.");
        error.statusCode = 400;
        throw error;
      }

      if (order.status !== "pending" && order.status !== "confirmed") {
        const error = new Error(
          "Only pending or confirmed orders can be cancelled.",
        );
        error.statusCode = 400;
        throw error;
      }

      // Restore stock only if it was previously deducted
      if (order.status === "confirmed") {
        for (const item of order.items) {
          const result = await Product.updateOne(
            {
              _id: item.productId,
            },
            {
              $inc: {
                stock: item.quantity,
              },
            },
            { session },
          );

          if (result.modifiedCount !== 1) {
            const error = new Error(
              `Could not restore inventory for ${item.name}.`,
            );

            error.statusCode = 400;
            throw error;
          }
        }
      }

      order.status = "cancelled";

      await order.save({ session });

      cancelledOrder = order;
    });

    return res.status(200).json({
      success: true,
      message:
        "Order cancelled successfully. Inventory has been updated where necessary.",
      data: cancelledOrder,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Something went wrong while cancelling the order.",
    });
  } finally {
    await session.endSession();
  }
};

// Update order status (Admin only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const allowedTransitions = {
      confirmed: ["processing"],
      processing: ["completed"],
    };

    if (!["processing", "completed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Allowed statuses are processing and completed.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const permittedStatuses = allowedTransitions[order.status] || [];

    if (!permittedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `An order cannot move from ${order.status} to ${status}.`,
      });
    }

    order.status = status;

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status} successfully.`,
      data: order,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the order status.",
    });
  }
};

// Update payment status (Admin only)
export const updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Only payment confirmation is supported.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be confirmed for a cancelled order.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "This order has already been marked as paid.",
      });
    }

    order.paymentStatus = "paid";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment confirmed successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Update payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating payment status.",
    });
  }
};
