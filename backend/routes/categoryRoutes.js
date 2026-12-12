
const express = require("express");
const router = express.Router();

const {
  addCategory,
  getCategories
} = require("../controllers/categoryController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// View categories
router.get("/", getCategories);

// Admin and Librarian can add categories
router.post(
  "/",
  protect,
  authorize("admin", "librarian"),
  addCategory
);

module.exports = router;
