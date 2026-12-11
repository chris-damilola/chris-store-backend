import mongoose from "mongoose";

// Product image schema
const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      default: "",
    },

    altText: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

// Main product schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Product description is required."],
      trim: true,
      maxlength: 2000,
    },

    shortDescription: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    price: {
      type: Number,
      required: [true, "Product price is required."],
      min: 0,
    },

    category: {
      type: String,
      required: [true, "Product category is required."],
      trim: true,
    },

    images: {
      type: [imageSchema],
      default: [],
    },

    sizes: {
      type: [String],
      default: [],
    },

    colors: {
      type: [String],
      default: [],
    },

    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: "Product stock must be a whole number.",
      },
    },

    featured: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  },
);

// Create product model
const Product = mongoose.model("Product", productSchema);

export default Product;
