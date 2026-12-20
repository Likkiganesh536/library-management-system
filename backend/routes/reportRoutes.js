const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { dashboard, report } = require("../controllers/reportController");

router.get("/dashboard", protect, authorize("admin", "librarian"), dashboard);
router.get("/:type", protect, authorize("admin", "librarian"), report);

module.exports = router;
