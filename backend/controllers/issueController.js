const Issue = require("../models/Issue");
const Book = require("../models/Book");
const User = require("../models/User");
const Settings = require("../models/Settings");
const Reservation = require("../models/Reservation");

const getSettings = async () => {
  return (await Settings.findOne()) || Settings.create({});
};

const fineForIssue = (issue, finePerDay) => {
  const due = new Date(issue.dueDate);
  const end = issue.returnDate ? new Date(issue.returnDate) : new Date();
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  const overdueDays = Math.max(0, Math.floor((endDay - dueDay) / 86400000));
  return overdueDays * finePerDay;
};

exports.issueBook = async (req, res) => {
  try {
    const { memberId, bookId, dueDate } = req.body;
    if (!memberId || !bookId) {
      return res.status(400).json({ success: false, message: "Member ID and Book ID are required" });
    }

    const [member, book, settings] = await Promise.all([
      User.findOne({ _id: memberId, role: "member", isActive: true }),
      Book.findById(bookId),
      getSettings()
    ]);
    if (!member) return res.status(404).json({ success: false, message: "Active member not found" });
    if (!book) return res.status(404).json({ success: false, message: "Book not found" });
    if (book.availableCopies < 1) return res.status(400).json({ success: false, message: "No copies available" });

    const [activeLoans, unpaid] = await Promise.all([
      Issue.countDocuments({ member: member._id, status: { $in: ["issued", "overdue"] } }),
      Issue.aggregate([
        { $match: { member: member._id, finePaid: false, fineAmount: { $gt: 0 } } },
        { $group: { _id: null, total: { $sum: "$fineAmount" } } }
      ])
    ]);
    if (activeLoans >= settings.maxBooksPerMember) {
      return res.status(400).json({ success: false, message: "Member has reached the borrow limit" });
    }
    if ((unpaid[0]?.total || 0) > settings.maxUnpaidFine) {
      return res.status(400).json({ success: false, message: "Member has unpaid fines above the allowed limit" });
    }

    const loanDate = dueDate ? new Date(dueDate) : new Date(Date.now() + settings.loanPeriodDays * 86400000);
    if (Number.isNaN(loanDate.getTime()) || loanDate <= new Date()) {
      return res.status(400).json({ success: false, message: "Due date must be a future date" });
    }

    const updatedBook = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );
    if (!updatedBook) return res.status(409).json({ success: false, message: "Book became unavailable" });

    try {
      const issue = await Issue.create({
        member: member._id,
        book: book._id,
        issuedBy: req.user._id,
        dueDate: loanDate
      });
      const populated = await Issue.findById(issue._id)
        .populate("member", "name email memberId")
        .populate("book", "title author isbn");
      res.status(201).json({ success: true, message: "Book issued successfully", issue: populated });
    } catch (error) {
      await Book.updateOne({ _id: bookId }, { $inc: { availableCopies: 1 } });
      throw error;
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllIssues = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const issues = await Issue.find(filter)
    .populate("member", "name email memberId")
    .populate("book", "title author isbn")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, totalIssues: issues.length, issues });
};

exports.getIssueById = async (req, res) => {
  const issue = await Issue.findById(req.params.id)
    .populate("member", "name email memberId")
    .populate("book", "title author isbn");
  if (!issue) return res.status(404).json({ success: false, message: "Issue record not found" });
  res.status(200).json({ success: true, issue });
};

exports.returnBook = async (req, res) => {
  try {
    const issue = await Issue.findOne({ _id: req.params.id, status: { $in: ["issued", "overdue"] } });
    if (!issue) return res.status(400).json({ success: false, message: "Issue record not found or already returned" });

    const settings = await getSettings();
    const returnDate = new Date();
    const fineAmount = fineForIssue({ dueDate: issue.dueDate, returnDate }, settings.finePerDay);

    issue.status = "returned";
    issue.returnDate = returnDate;
    issue.fineAmount = fineAmount;
    await issue.save();
    await Book.updateOne({ _id: issue.book }, { $inc: { availableCopies: 1 } });

    const nextReservation = await Reservation.findOne({
      book: issue.book,
      status: "pending"
    }).sort({ reservedAt: 1 });
    if (nextReservation) {
      nextReservation.status = "available";
      nextReservation.expiresAt = new Date(Date.now() + 2 * 86400000);
      await nextReservation.save();
    }

    res.status(200).json({
      success: true,
      message: "Book returned successfully",
      overdueDays: fineAmount / settings.finePerDay,
      finePerDay: settings.finePerDay,
      totalFine: fineAmount,
      issue
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to return book" });
  }
};

exports.renewBook = async (req, res) => {
  try {
    const issue = await Issue.findOne({
      _id: req.params.id,
      status: { $in: ["issued", "overdue"] }
    });
    if (!issue) return res.status(404).json({ success: false, message: "Active loan not found" });
    if (req.user.role === "member" && String(issue.member) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "You can only renew your own loan" });
    }
    if (issue.renewCount >= 1) return res.status(400).json({ success: false, message: "Loan has already been renewed" });

    const reservation = await Reservation.exists({ book: issue.book, status: "pending" });
    if (reservation) return res.status(400).json({ success: false, message: "Loan cannot be renewed because the book is reserved" });

    const settings = await getSettings();
    issue.dueDate = new Date(issue.dueDate.getTime() + settings.loanPeriodDays * 86400000);
    issue.renewCount += 1;
    await issue.save();
    res.status(200).json({ success: true, message: "Loan renewed successfully", issue });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to renew loan" });
  }
};

exports.getMemberIssues = async (req, res) => {
  const memberId = req.params.memberId || req.user._id;
  if (req.user.role === "member" && String(memberId) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  const issues = await Issue.find({ member: memberId })
    .populate("book", "title author isbn coverImage")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, totalIssues: issues.length, issues });
};

exports.payFine = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: "Issue record not found" });
  if (issue.fineAmount <= 0) return res.status(400).json({ success: false, message: "No fine to pay" });
  issue.finePaid = true;
  await issue.save();
  res.status(200).json({ success: true, message: "Fine marked as paid", issue });
};
