const Reservation = require("../models/Reservation");
const Book = require("../models/Book");

exports.createReservation = async (req, res) => {
  try {
    const bookId = req.body.bookId || req.body.book;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: "Book not found" });
    if (book.availableCopies > 0) {
      return res.status(400).json({ success: false, message: "This book is currently available" });
    }

    const existing = await Reservation.findOne({
      book: bookId,
      member: req.user._id,
      status: { $in: ["pending", "available"] }
    });
    if (existing) return res.status(409).json({ success: false, message: "You already reserved this book" });

    const reservation = await Reservation.create({ book: bookId, member: req.user._id });
    res.status(201).json({ success: true, message: "Book reserved successfully", reservation });
  } catch (error) {
    res.status(400).json({ success: false, message: "Failed to reserve book" });
  }
};

exports.getMyReservations = async (req, res) => {
  const reservations = await Reservation.find({ member: req.user._id })
    .populate("book", "title author isbn coverImage")
    .sort({ reservedAt: 1 });
  res.status(200).json({ success: true, reservations });
};

exports.cancelReservation = async (req, res) => {
  const reservation = await Reservation.findOne({
    _id: req.params.id,
    member: req.user._id,
    status: { $in: ["pending", "available"] }
  });
  if (!reservation) return res.status(404).json({ success: false, message: "Active reservation not found" });
  reservation.status = "cancelled";
  await reservation.save();
  res.status(200).json({ success: true, message: "Reservation cancelled" });
};
