import express from "express";

import {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC ROUTES
// Get all product
router.get("/", getAllProducts);
//Get single product
router.get("/:id", getSingleProduct);

// PROTECTED ADMIN ROUTES
// Create Product
router.post("/", protect, createProduct);
//update product
router.patch("/:id", protect, updateProduct);
//delete product
router.delete("/:id", protect, deleteProduct);

export default router;
