
const Book = require("../models/Book");
const User = require("../models/User");
const Issue = require("../models/Issue");

// Get library dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalBooks,
      totalMembers,
      issuedBooks,
      returnedBooks,
      bookStats,
      fineStats
    ] = await Promise.all([
      Book.countDocuments(),

      User.countDocuments({
        role: "member",
        isActive: true
      }),

      Issue.countDocuments({
        status: "issued"
      }),

      Issue.countDocuments({
        status: "returned"
      }),

      Book.aggregate([
        {
          $group: {
            _id: null,
            totalCopies: { $sum: "$totalCopies" },
            availableCopies: { $sum: "$availableCopies" }
          }
        }
      ]),

      Issue.aggregate([
        { $match: { finePaid: false } },
        {
          $group: {
            _id: null,
            totalFine: { $sum: "$fineAmount" }
          }
        }
      ])
    ]);

    const stats = {
      totalBooks,
      totalMembers,
      issuedBooks,
      returnedBooks,
      totalCopies: bookStats[0]?.totalCopies || 0,
      availableCopies: bookStats[0]?.availableCopies || 0,
      totalFine: fineStats[0]?.totalFine || 0
    };

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      stats
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
