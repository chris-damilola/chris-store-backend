import Product from "../models/product.js";

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      category,
      images,
      sizes,
      colors,
      stock,
      featured,
      status,
    } = req.body;

    const product = await Product.create({
      name,
      description,
      shortDescription,
      price,
      category,
      images,
      sizes,
      colors,
      stock,
      featured,
      status,
    });

    if (!req.body) {
      return res.status(404).json({
        success: false,
        message: "All fields are required!",
      });
    }

    res.status(201).json({
      success: true,
      message: "Product created successfully!",
      data: {
        product,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all active products with search, filters, sorting and pagination
// @route   GET /api/products
// @access  Public

export const getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      featured,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10",
    } = req.query;

    // 1. Validate pagination
    const currentPage = Number(page);
    const itemsPerPage = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(itemsPerPage) ||
      itemsPerPage < 1 ||
      itemsPerPage > 50
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid pagination values. Page must be at least 1 and limit must be between 1 and 50.",
      });
    }

    // 2. Build product filter
    const filter = {
      status: "active",
    };

    // 3. Search products
    if (search) {
      if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Search must be a string of no more than 100 characters.",
        });
      }

      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { shortDescription: searchRegex },
        { category: searchRegex },
      ];
    }

    // 4. Filter by category
    if (category) {
      if (typeof category !== "string" || category.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid category.",
        });
      }

      const safeCategory = category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.category = {
        $regex: `^${safeCategory}$`,
        $options: "i",
      };
    }

    // 5. Filter by price
    const priceFilter = {};

    if (minPrice !== undefined) {
      const minimum = Number(minPrice);

      if (!Number.isFinite(minimum) || minimum < 0) {
        return res.status(400).json({
          success: false,
          message: "Minimum price must be a valid non-negative number.",
        });
      }

      priceFilter.$gte = minimum;
    }

    if (maxPrice !== undefined) {
      const maximum = Number(maxPrice);

      if (!Number.isFinite(maximum) || maximum < 0) {
        return res.status(400).json({
          success: false,
          message: "Maximum price must be a valid non-negative number.",
        });
      }

      priceFilter.$lte = maximum;
    }

    if (
      priceFilter.$gte !== undefined &&
      priceFilter.$lte !== undefined &&
      priceFilter.$gte > priceFilter.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot be greater than maximum price.",
      });
    }

    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }

    // 6. Filter featured products
    if (featured !== undefined) {
      if (featured !== "true" && featured !== "false") {
        return res.status(400).json({
          success: false,
          message: "Featured must be true or false.",
        });
      }

      filter.featured = featured === "true";
    }

    // 7. Validate sorting
    const allowedSortFields = ["createdAt", "price", "name"];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field.",
      });
    }

    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({
        success: false,
        message: "Sort order must be asc or desc.",
      });
    }

    const sortOptions = {
      [sortBy]: order === "asc" ? 1 : -1,
    };

    // 8. Calculate pagination
    const skip = (currentPage - 1) * itemsPerPage;

    // 9. Retrieve products and total count
    const [products, totalProducts] = await Promise.all([
      Product.find(filter).sort(sortOptions).skip(skip).limit(itemsPerPage),

      Product.countDocuments(filter),
    ]);

    // 10. Calculate total pages
    const totalPages = Math.ceil(totalProducts / itemsPerPage);

    // 11. Return response
    res.status(200).json({
      success: true,
      count: products.length,
      total: totalProducts,
      pagination: {
        currentPage,
        limit: itemsPerPage,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      status: "active",
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product retrieved successfully!",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      shortDescription,
      price,
      category,
      images,
      sizes,
      colors,
      stock,
      featured,
      status,
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Only update fields supplied in the request
    const updates = {
      name,
      description,
      shortDescription,
      price,
      category,
      images,
      sizes,
      colors,
      stock,
      featured,
      status,
    };

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        product[key] = value;
      }
    });

    // Save triggers the product pre-validation hook
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully!",
    });
  } catch (error) {
    if (error.name === "castError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID!",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
