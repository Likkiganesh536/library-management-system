
const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true
    },

    issueDate: {
      type: Date,
      default: Date.now
    },

    dueDate: {
      type: Date,
      required: true
    },

    returnDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["issued", "returned", "overdue"],
      default: "issued"
    },
    renewCount: { type: Number, default: 0, min: 0, max: 1 },
    fineAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    finePaid: { type: Boolean, default: false },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Issue", issueSchema);
