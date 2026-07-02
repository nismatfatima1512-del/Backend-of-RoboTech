require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

// Initialize DB Hook
connectDB();

// Global Rules Engine Middlewares
app.use(express.json());
app.use(cors({ origin: "*" }));

// Route Mappings
app.use("/", authRoutes);
app.use("/api", chatRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🤖 RoboTech Core Service Module Running on Port: ${PORT}`);
});