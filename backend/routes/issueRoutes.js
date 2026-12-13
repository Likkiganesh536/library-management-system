
const express = require("express");
const router = express.Router();

const {
  issueBook,
  getAllIssues,
  getIssueById,
  returnBook,
  getMemberIssues
} = require("../controllers/issueController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, authorize("admin", "librarian"), issueBook);

router.get("/", protect, authorize("admin", "librarian"), getAllIssues);

router.get("/member/:memberId", protect, authorize("admin", "librarian"), getMemberIssues);

router.get("/:id", protect, authorize("admin", "librarian"), getIssueById);

router.put("/return/:id", protect, authorize("admin", "librarian"), returnBook);

module.exports = router;
