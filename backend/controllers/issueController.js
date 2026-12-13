const Issue = require("../models/Issue");
const Book = require("../models/Book");
const User = require("../models/User");
exports.issueBook = async (req, res) => {
  try {
    const { memberId, bookId, dueDate } = req.body;

    if (!memberId || !bookId || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Member ID, Book ID and due date are required"
      });
    }

    const member = await User.findOne({
      _id: memberId,
      role: "member",
      isActive: true
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Active member not found"
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    if (
      !Number.isInteger(book.availableCopies) ||
      book.availableCopies < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Book copies are invalid or unavailable"
      });
    }

    // Update book availability first
    book.availableCopies -= 1;
    await book.save();

    try {
      // Create issue record after successful book update
      const issue = await Issue.create({
        member: memberId,
        book: bookId,
        dueDate
      });

      return res.status(201).json({
        success: true,
        message: "Book issued successfully",
        issue
      });

    } catch (issueError) {
      // Restore book availability if issue creation fails
      book.availableCopies += 1;
      await book.save();
      throw issueError;
    }

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all issued books
exports.getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate("member", "name email memberId")
      .populate("book", "title author isbn")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalIssues: issues.length,
      issues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get issue by ID
exports.getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("member", "name email memberId")
      .populate("book", "title author isbn");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found"
      });
    }

    res.status(200).json({
      success: true,
      issue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found"
      });
    }

    if (issue.status === "returned") {
      return res.status(400).json({
        success: false,
        message: "Book already returned"
      });
    }

    const book = await Book.findById(issue.book);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    issue.status = "returned";
    issue.returnDate = new Date();
    await issue.save();

    book.availableCopies += 1;
    await book.save();

    res.status(200).json({
      success: true,
      message: "Book returned successfully",
      issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get member borrowing history
exports.getMemberIssues = async (req, res) => {
  try {
    const issues = await Issue.find({
      member: req.params.memberId
    })
      .populate("book", "title author isbn")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalIssues: issues.length,
      issues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Return book with automatic fine calculation
// exports.returnBook = async (req, res) => {
//   try {
//     const issue = await Issue.findById(req.params.id);

//     if (!issue) {
//       return res.status(404).json({
//         success: false,
//         message: "Issue record not found"
//       });
//     }

//     if (issue.status === "returned") {
//       return res.status(400).json({
//         success: false,
//         message: "Book already returned"
//       });
//     }

//     const book = await Book.findById(issue.book);

//     if (!book) {
//       return res.status(404).json({
//         success: false,
//         message: "Book not found"
//       });
//     }

//     // Calculate overdue days
//     const returnDate = new Date();
//     const dueDate = new Date(issue.dueDate);

//     const overdueMilliseconds = returnDate - dueDate;

//     const overdueDays = Math.max(
//       0,
//       Math.ceil(overdueMilliseconds / (1000 * 60 * 60 * 24))
//     );

//     // Fine is ₹5 per overdue day
//     const finePerDay = 5;
//     const fine = overdueDays * finePerDay;

//     // Update issue record
//     issue.status = "returned";
//     issue.returnDate = returnDate;
//     issue.fine = fine;

//     await issue.save();

//     // Restore available book copies
//     book.availableCopies += 1;
//     await book.save();

//     return res.status(200).json({
//       success: true,
//       message: "Book returned successfully",
//       overdueDays,
//       finePerDay,
//       totalFine: fine,
//       issue
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message
//     });
//   }
// };

// Return book with automatic fine calculation
exports.returnBook = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found"
      });
    }

    if (issue.status === "returned") {
      return res.status(400).json({
        success: false,
        message: "Book already returned"
      });
    }

    const book = await Book.findById(issue.book);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    const returnDate = new Date();
    const dueDate = new Date(issue.dueDate);

    const returnDay = Date.UTC(
      returnDate.getUTCFullYear(),
      returnDate.getUTCMonth(),
      returnDate.getUTCDate()
    );

    const dueDay = Date.UTC(
      dueDate.getUTCFullYear(),
      dueDate.getUTCMonth(),
      dueDate.getUTCDate()
    );

    const overdueDays = Math.max(
      0,
      Math.floor(
        (returnDay - dueDay) / (1000 * 60 * 60 * 24)
      )
    );

    const finePerDay = 5;
    const fine = overdueDays * finePerDay;

    issue.status = "returned";
    issue.returnDate = returnDate;
    issue.fine = fine;

    await issue.save();

    book.availableCopies += 1;
    await book.save();

    return res.status(200).json({
      success: true,
      message: "Book returned successfully",
      overdueDays,
      finePerDay,
      totalFine: fine,
      issue
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
