const express = require("express");

const router = express.Router();

const {
  register,
  login
} = require("../controllers/authController");

const {
  protect
} = require("../middleware/authMiddleware");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected profile route
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      memberId: req.user.memberId
    }
  });
});

module.exports = router;