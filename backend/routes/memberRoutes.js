
const express = require("express");
const router = express.Router();

const {
  getAllMembers,
  getMemberById,
  updateMember,
  deleteMember
} = require("../controllers/memberController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, authorize("admin", "librarian"), getAllMembers);

router.get("/:id", protect, authorize("admin", "librarian"), getMemberById);

router.put("/:id", protect, authorize("admin", "librarian"), updateMember);

router.delete("/:id", protect, authorize("admin", "librarian"), deleteMember);

module.exports = router;
