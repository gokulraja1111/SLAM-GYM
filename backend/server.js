const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Booking = require("./models/Booking");
const auth = require("./middleware/auth");

dotenv.config();

const app = express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://slam-gym-frontend.onrender.com"
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());

const plans = [
  { name: "Basic", price: 999, duration: "1 Month" },
  { name: "Pro", price: 2499, duration: "3 Months" },
  { name: "Elite", price: 7999, duration: "12 Months" }
];

app.get("/", (req, res) => res.send("Welcome to SLAM Gym API"));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/plans", (req, res) => res.json(plans));

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      return res.status(400).json({ message: "Enter your name, a valid email and a password of at least 8 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) return res.status(409).json({ message: "Email already registered." });

    const hashedPassword = await bcrypt.hash(password, 12);
    await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
    return res.status(201).json({ message: "Registration successful. Please log in." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email already registered." });
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Registration failed." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    return res.json({
      message: "Login successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed." });
  }
});

app.get("/api/auth/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch profile." });
  }
});

app.post("/api/bookings", auth, async (req, res) => {
  try {
    const { program, bookingDate } = req.body;
    const allowedPrograms = ["Strength Training", "Cardio Training", "CrossFit", "Personal Training"];
    const parsedDate = new Date(bookingDate);

    if (!allowedPrograms.includes(program) || !bookingDate || Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Choose a valid program and booking date." });
    }
    if (parsedDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ message: "Booking date cannot be in the past." });
    }

    const booking = await Booking.create({ user: req.user.id, program, bookingDate: parsedDate });
    return res.status(201).json({ message: "Session booked successfully.", booking });
  } catch (error) {
    console.error("Booking error:", error);
    return res.status(500).json({ message: "Booking failed." });
  }
});

app.get("/api/bookings", auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({ bookingDate: 1 });
    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch bookings." });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("MONGO_URI and JWT_SECRET must be set in backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");
    app.listen(PORT, () => console.log(`SLAM server running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();