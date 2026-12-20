const Issue = require("../models/Issue");
const Book = require("../models/Book");
const User = require("../models/User");
const Settings = require("../models/Settings");

exports.dashboard = async (req, res) => {
  const today = new Date();
  const [totalBooks, activeMembers, issued, returned, overdue, fine, copies] = await Promise.all([
    Book.countDocuments(),
    User.countDocuments({ role: "member", isActive: true }),
    Issue.countDocuments({ status: { $in: ["issued", "overdue"] } }),
    Issue.countDocuments({ status: "returned" }),
    Issue.countDocuments({ status: { $in: ["issued", "overdue"] }, dueDate: { $lt: today } }),
    Issue.aggregate([
      { $match: { finePaid: false } },
      { $group: { _id: null, total: { $sum: "$fineAmount" } } }
    ]),
    Book.aggregate([{ $group: { _id: null, total: { $sum: "$totalCopies" }, available: { $sum: "$availableCopies" } } }])
  ]);
  res.status(200).json({
    success: true,
    stats: {
      totalBooks,
      totalMembers: activeMembers,
      issuedBooks: issued,
      returnedBooks: returned,
      overdueBooks: overdue,
      totalFine: fine[0]?.total || 0,
      totalCopies: copies[0]?.total || 0,
      availableCopies: copies[0]?.available || 0
    }
  });
};

exports.report = async (req, res) => {
  const type = req.params.type;
  if (type === "overdue") {
    const items = await Issue.find({ status: { $in: ["issued", "overdue"] }, dueDate: { $lt: new Date() } })
      .populate("member", "name email memberId")
      .populate("book", "title isbn")
      .sort({ dueDate: 1 });
    return res.status(200).json({ success: true, type, items });
  }
  if (type === "popular-books") {
    const items = await Issue.aggregate([
      { $group: { _id: "$book", issueCount: { $sum: 1 } } },
      { $sort: { issueCount: -1 } },
      { $limit: 20 },
      { $lookup: { from: "books", localField: "_id", foreignField: "_id", as: "book" } },
      { $unwind: "$book" },
      { $project: { _id: 0, bookId: "$book._id", title: "$book.title", author: "$book.author", isbn: "$book.isbn", issueCount: 1 } }
    ]);
    return res.status(200).json({ success: true, type, items });
  }
  if (type === "monthly") {
    const items = await Issue.aggregate([
      { $group: { _id: { year: { $year: "$issueDate" }, month: { $month: "$issueDate" } }, count: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);
    return res.status(200).json({ success: true, type, items });
  }
  res.status(400).json({ success: false, message: "Unknown report type" });
};
