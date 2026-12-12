
const Category = require("../models/Category");

// Add category
exports.addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required"
      });
    }

    const existing = await Category.findOne({
      name: name.trim()
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category
    });

  } catch (error) {
    console.error("Category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create category"
    });
  }
};

// View categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      categories
    });

  } catch (error) {
    console.error("Fetch categories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories"
    });
  }
};
