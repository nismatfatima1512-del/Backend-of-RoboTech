const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Native Email Sign Up
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, email: newUser.email }, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.status(201).json({ success: true, token, message: "Registration successful!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server registry error." });
  }
});

// Native Email Sign In
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide both email and password." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, redirectToSignup: true, message: "This account does not exist." });
    }

    if (!user.password) {
      return res.status(400).json({ success: false, message: "Please use Google Auth to Sign In." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Incorrect password." });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.json({ success: true, token, message: "Login successful!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

// Google Sign-In Verification Gateway
router.post("/auth/google", async (req, res) => {
  try {
    const { token } = req.body;
    const ticket = await client.verifyIdToken({ idToken: token, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const { sub: googleId, email } = payload;

    let user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, redirectToSignup: true, message: "No account found. Sign up first." });
    }

    if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    const backendToken = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.json({ success: true, token: backendToken });
  } catch (error) {
    res.status(401).json({ success: false, message: "Google Auth verification failed." });
  }
});

// Google Registration Onboarding Gateway
router.post("/signup/google", async (req, res) => {
  try {
    const { token } = req.body;
    const ticket = await client.verifyIdToken({ idToken: token, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name } = payload;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: "Account already exists. Please Sign In." });
    }

    user = new User({ name, email, googleId });
    await user.save();

    const backendToken = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "24h" });
    res.status(201).json({ success: true, token: backendToken, message: "Google Sign-Up successful!" });
  } catch (error) {
    res.status(401).json({ success: false, message: "Google Registration handshake failed." });
  }
});

module.exports = router;