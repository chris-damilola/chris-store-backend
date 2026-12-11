import express from "express";
import "dotenv/config";
import cors from "cors";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./auth/authRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

const app = express();

// middleware

// allows react frontend to communicate with our backend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

// allows express to understand JSON data sent through API request
app.use(express.json());

// allows express to parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Business Store API is running!",
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
  });
});

// Product routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/business", businessRoutes);
app.use("/api/orders", orderRoutes);

export default app;
