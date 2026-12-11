import Business from "../models/business.js";
import { validateBusinessData } from "../utils/businessValidation.js";
// @desc    Get business settings
// @route   GET /api/business
// @access  Public

export const getBusiness = async (req, res) => {
  try {
    const business = await Business.findOne();

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business information has not been configured yet.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Business information retrieved successfully.",
      data: business,
    });
  } catch (error) {
    console.error("Get business error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve business information.",
    });
  }
};

// @desc    Create business settings
// @route   POST /api/business
// @access  Admin

export const createBusiness = async (req, res) => {
  try {
    const {
      businessName,
      logo,
      description,
      email,
      phone,
      whatsappNumber,
      address,
      socialLinks,
      currency,
    } = req.body;

    const validationErrors = validateBusinessData(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Business information validation failed.",
        errors: validationErrors,
      });
    }
    if (
      !businessName ||
      typeof businessName !== "string" ||
      !businessName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Business name is required.",
      });
    }

    // Prevent multiple business settings documents
    const existingBusiness = await Business.findOne();

    if (existingBusiness) {
      return res.status(409).json({
        success: false,
        message: "Business settings already exist. Please update them instead.",
      });
    }

    const business = await Business.create({
      businessName,
      logo,
      description,
      email,
      phone,
      whatsappNumber,
      address,
      socialLinks,
      currency: currency || "NGN",
    });

    res.status(201).json({
      success: true,
      message: "Business settings created successfully.",
      data: business,
    });
  } catch (error) {
    console.error("Create business error:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update business settings
// @route   PATCH /api/business
// @access  Admin

export const updateBusiness = async (req, res) => {
  try {
    const allowedFields = [
      "businessName",
      "logo",
      "description",
      "email",
      "phone",
      "whatsappNumber",
      "address",
      "socialLinks",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid update fields provided.",
      });
    }

    const validationErrors = validateBusinessData(updates);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Business information validation failed.",
        errors: validationErrors,
      });
    }

    if (
      updates.businessName !== undefined &&
      (typeof updates.businessName !== "string" || !updates.businessName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Business name cannot be empty.",
      });
    }

    const business = await Business.findOneAndUpdate({}, updates, {
      new: true,
      runValidators: true,
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business settings not found. Create them first.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Business settings updated successfully.",
      data: business,
    });
  } catch (error) {
    console.error("Update business error:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
