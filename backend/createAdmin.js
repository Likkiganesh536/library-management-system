
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Import User model
const User = require("./models/User");

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected!");

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password || password.length < 12) {
      throw new Error(
        "Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters)"
      );
    }

    // Check whether Admin already exists
    const existingAdmin = await User.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      console.log("Admin account already exists!");
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create Admin
    const admin = await User.create({
      name: "Library Administrator",
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin created successfully!");
    console.log("Admin Email:", admin.email);

  } catch (error) {
    console.error("Error creating admin:", error.message);

  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
