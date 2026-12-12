const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    author: {
      type: String,
      required: true,
      trim: true
    },

    isbn: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    publisher: {
      type: String,
      default: ""
    },

    publishedYear: {
      type: Number
    },

    totalCopies: {
      type: Number,
      required: true,
      min: 1
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0
    },

    coverImage: {
      type: String,
      default: ""
    },

    shelfLocation: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Search index
bookSchema.index({
  title: "text",
  author: "text"
});

module.exports = mongoose.model("Book", bookSchema);