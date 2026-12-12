const Book = require("../models/Book");
const Category = require("../models/Category");

exports.addBook = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      publishedYear,
      totalCopies,
      coverImage,
      shelfLocation
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !author ||
      !isbn ||
      !category ||
      totalCopies === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    // Validate total copies
    if (
      !Number.isInteger(Number(totalCopies)) ||
      Number(totalCopies) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Total copies must be at least 1"
      });
    }

    // Check duplicate ISBN
    const existingBook = await Book.findOne({
      isbn: isbn.trim()
    });

    if (existingBook) {
      return res.status(409).json({
        success: false,
        message: "Book with this ISBN already exists"
      });
    }

    // Check category
    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // Create book
    const book = await Book.create({
      title,
      author,
      isbn: isbn.trim(),
      category,
      publisher,
      publishedYear,
      totalCopies: Number(totalCopies),
      availableCopies: Number(totalCopies),
      coverImage,
      shelfLocation
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      book
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to add book"
    });
  }
};

exports.getAllBooks = async (req, res) => {
  try {
    const {
      q,
      category,
      available,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    // Search title, author or ISBN
    if (q) {
      const searchRegex = new RegExp(
        q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { author: searchRegex },
        { isbn: searchRegex }
      ];
    }

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Availability filter
    if (available === "true") {
      filter.availableCopies = { $gt: 0 };
    }

    if (available === "false") {
      filter.availableCopies = 0;
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const books = await Book.find(filter)
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    const totalBooks = await Book.countDocuments(filter);

    res.status(200).json({
      success: true,
      totalBooks,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalBooks / pageSize),
      books
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch books"
    });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("category", "name");

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    res.status(200).json({
      success: true,
      book
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid book ID"
    });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Do not allow direct modification of stock
    delete updates.availableCopies;
    delete updates._id;

    if (updates.isbn) {
      updates.isbn = updates.isbn.trim();

      const duplicate = await Book.findOne({
        isbn: updates.isbn,
        _id: { $ne: req.params.id }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "ISBN already belongs to another book"
        });
      }
    }

    if (updates.category) {
      const categoryExists = await Category.findById(
        updates.category
      );

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found"
        });
      }
    }

    if (updates.totalCopies !== undefined) {
      const newTotal = Number(updates.totalCopies);

      if (!Number.isInteger(newTotal) || newTotal < 1) {
        return res.status(400).json({
          success: false,
          message: "Total copies must be at least 1"
        });
      }

      const currentBook = await Book.findById(req.params.id);

      if (!currentBook) {
        return res.status(404).json({
          success: false,
          message: "Book not found"
        });
      }

      const issuedCopies =
        currentBook.totalCopies - currentBook.availableCopies;

      if (newTotal < issuedCopies) {
        return res.status(400).json({
          success: false,
          message: "Total copies cannot be less than issued copies"
        });
      }

      updates.totalCopies = newTotal;
      updates.availableCopies = newTotal - issuedCopies;
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    ).populate("category", "name");

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      book
    });

  } catch (error) {
    console.error(error);

    res.status(400).json({
      success: false,
      message: "Failed to update book"
    });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    // Prevent deleting books that are currently issued
    if (book.availableCopies < book.totalCopies) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a book while copies are issued"
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete book"
    });
  }
};