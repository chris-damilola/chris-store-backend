import express from "express";

import {
  createOrder,
  getAllOrders,
  getSingleOrder,
  confirmOrder,
  cancelOrder,
  updateOrderStatus,
  updatePaymentStatus,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer creates an order
router.post("/", createOrder);

// Admin retrieves all orders
router.get("/", protect, getAllOrders);

// Admin confirms an order
router.patch("/:id/confirm", protect, confirmOrder);

// Admin cancels an order
router.patch("/:id/cancel", protect, cancelOrder);

// Admin updates order status
router.patch("/:id/status", protect, updateOrderStatus);

// Admin updates payment status
router.patch("/:id/payment", protect, updatePaymentStatus);

// Admin retrieves one order
router.get("/:id", protect, getSingleOrder);

export default router;
