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

router.put("/profile", protect, async (req, res) => {
  try {
    const { name, phone, password } = req.body;
    if (name !== undefined) req.user.name = name;
    if (phone !== undefined) req.user.phone = phone;
    if (password) {
      if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters" });
      const bcrypt = require("bcryptjs");
      req.user.password = await bcrypt.hash(password, 10);
    }
    await req.user.save();
    res.status(200).json({
      success: true,
      message: "Profile updated",
      user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, memberId: req.user.memberId, phone: req.user.phone }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: "Profile update failed" });
  }
});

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