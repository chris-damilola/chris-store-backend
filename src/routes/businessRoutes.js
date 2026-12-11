import express from "express";

import {
  getBusiness,
  createBusiness,
  updateBusiness,
} from "../controllers/businessController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getBusiness);

// Admin-only routes
router.post("/", protect, createBusiness);
router.patch("/", protect, updateBusiness);

export default router;
