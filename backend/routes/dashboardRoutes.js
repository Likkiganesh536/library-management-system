
const express = require("express");
const router = express.Router();

const { getDashboardStats } = require("../controllers/dashboardController");

const { protect, authorize } = require("../middleware/authMiddleware");

// Admin and librarian dashboard
router.get(
  "/stats",
  protect,
  authorize("admin", "librarian"),
  getDashboardStats
);

module.exports = router;
