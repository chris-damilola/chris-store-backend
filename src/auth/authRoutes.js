import express from "express";

import { adminLogin, getCurrentAdmin } from "./authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.post("/login", adminLogin);

// Protected route
router.get("/me", protect, getCurrentAdmin);

export default router;
