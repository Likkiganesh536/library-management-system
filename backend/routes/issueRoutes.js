
const express = require("express");
const router = express.Router();

const {
  issueBook,
  getAllIssues,
  getIssueById,
  returnBook,
  getMemberIssues,
  renewBook,
  payFine
} = require("../controllers/issueController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, authorize("admin", "librarian"), issueBook);
router.post("/issue", protect, authorize("admin", "librarian"), issueBook);

router.get("/", protect, authorize("admin", "librarian"), getAllIssues);

router.get("/member/:memberId", protect, authorize("admin", "librarian"), getMemberIssues);
router.get("/my", protect, authorize("member"), getMemberIssues);
router.put("/:id/renew", protect, authorize("member", "librarian", "admin"), renewBook);
router.put("/:id/pay-fine", protect, authorize("admin", "librarian"), payFine);

router.get("/:id", protect, authorize("admin", "librarian"), getIssueById);

router.put("/return/:id", protect, authorize("admin", "librarian"), returnBook);
router.put("/:id/return", protect, authorize("admin", "librarian"), returnBook);

module.exports = router;
