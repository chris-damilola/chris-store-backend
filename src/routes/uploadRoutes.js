import express from "express";

import upload from "../middleware/upload.js";

import {
  uploadProductImage,
  uploadBusinessLogo,
} from "../controllers/uploadController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/product-image",
  protect,
  upload.single("image"),
  uploadProductImage,
);

router.post(
  "/business-logo",
  protect,
  upload.single("image"),
  uploadBusinessLogo,
);

export default router;
