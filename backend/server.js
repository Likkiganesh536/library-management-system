const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const Category = require("./models/Category");
const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const memberRoutes = require("./routes/memberRoutes");
const issueRoutes = require("./routes/issueRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();

app.use(cors());
app.use(express.json());
// Member routes
app.use("/api/members", memberRoutes);
// Issue routes
app.use("/api/issues", issueRoutes);
// Dashboard routes
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/transactions", issueRoutes);
app.use("/api/users", memberRoutes);
// Authentication routes
app.use("/api/auth", authRoutes);

// Book routes
app.use("/api/books", bookRoutes);

// Category routes
app.use("/api/categories", categoryRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Library Management System API is running!"
  });
});

const PORT = process.env.PORT || 5000;
const DEFAULT_CATEGORIES = ["Civils", "EEE", "ECE", "AIML", "IT"];

const startServer = async () => {
  try {
    await connectDB();

    await Promise.all(
      DEFAULT_CATEGORIES.map((name) =>
        Category.updateOne(
          { name },
          { $setOnInsert: { name } },
          { upsert: true }
        )
      )
    );

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();