const express = require("express");
const router = express.Router();

const {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook
} = require("../controllers/bookController");

const {
  protect,
  authorize
} = require("../middleware/authMiddleware");

// Public: view books
router.get("/", getAllBooks);
router.get("/:id", getBookById);

// Admin and Librarian: manage books
router.post(
  "/",
  protect,
  authorize("admin", "librarian"),
  addBook
);

router.put(
  "/:id",
  protect,
  authorize("admin", "librarian"),
  updateBook
);

router.delete(
  "/:id",
  protect,
  authorize("admin", "librarian"),
  deleteBook
);

module.exports = router;