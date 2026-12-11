import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Admin from "../models/admin.js";

// @desc    Admin login
// @route   POST /api/auth/login
// @access  Public

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find admin by email
    // Password is explicitly selected because its schema has select: false
    const admin = await Admin.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare submitted password with hashed password
    const isPasswordCorrect = await bcrypt.compare(password, admin.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email and password must be valid strings.",
      });
    }

    if (email.length > 254 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Email or password exceeds the allowed length.",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    // Return successful response
    res.status(200).json({
      success: true,
      message: "Admin login successful.",
      data: {
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};

// @desc    Get currently authenticated admin
// @route   GET /api/auth/me
// @access  Private

export const getCurrentAdmin = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Admin profile retrieved successfully.",
      data: {
        admin: req.admin,
      },
    });
  } catch (error) {
    console.error("Get current admin error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve admin profile.",
    });
  }
};
