const express = require("express");
require("dotenv").config();
const dbURI = process.env.MONGODB_URI;
const apiKey = process.env.GCP_API_KEY;
const cors = require("cors");
const mongoose = require("mongoose");
const { GoogleGenAI } = require("@google/genai");

console.log("=== Debug: Script execution started ===");

const app = express();
const PORT = 3005; 

app.use(cors());
app.use(express.json());

// ==========================================================================
// START SERVER
// ==========================================================================
app.listen(PORT, () => {
  console.log(`\n🚀 SUCCESS: RoboTech AI Assistant Backend is live on port ${PORT}!`);
}).on('error', (err) => {
  console.error("❌ SERVER STARTUP ERROR:", err.message);
});

// ==========================================================================
// CONNECT TO DATABASE
// ==========================================================================
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("✅ DATABASE STATUS: Connected successfully to MongoDB"))
.catch((error) => console.error("❌ DATABASE STATUS: Connection failed!", error.message));

// ==========================================================================
// SCHEMAS & INITIALIZATION
// ==========================================================================
const chatLogSchema = new mongoose.Schema({
  username: { type: String, required: true }, // Ties history to a specific account
  sessionId: { type: String, required: true },
  role: { type: String, enum: ["user", "assistant"], required: true },
  text: { type: String, required: true },
  isSaved: { type: Boolean, default: false },
  isStarred: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const ChatLog = mongoose.model("ChatLog", chatLogSchema);


let aiEngine;
try {
  aiEngine = new GoogleGenAI({ apiKey: process.env.GCP_API_KEY });
} catch (e) {
  console.error("❌ AI ENGINE: Initialization failed", e.message);
}

// ==========================================================================
// ROUTES
// ==========================================================================

/* --- CHAT API ENDPOINT --- */
app.post("/api/chat", async (req, res) => {
  try {
    const { message, sessionId, isLoggedIn, username } = req.body;
    if (!message || !sessionId) return res.status(400).json({ success: false, message: "Missing tracking metrics" });

    const aiResponse = await aiEngine.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
    });

    const aiResponseText = aiResponse.text || "Processing request...";
    
    // Only save if logged in AND a username exists
    if (isLoggedIn === true && username) {
      await ChatLog.create([
        { username, sessionId, role: "user", text: message },
        { username, sessionId, role: "assistant", text: aiResponseText }
      ]);
    }

    return res.status(200).json({ success: true, data: aiResponseText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server execution error" });
  }
});

/* --- HISTORY RETRIEVAL ENDPOINT --- */
app.get("/api/chat/history", async (req, res) => {
  try {
    const { type, isLoggedIn, username } = req.query;
    
    // Strict guard: If logged out or username is missing, return absolutely nothing
    if (isLoggedIn !== "true" || !username) {
      return res.status(200).json({ success: true, data: [] });
    }

    // Filter strictly by the current logged-in username
    let searchCriteria = { username: username }; 
    
    if (type === "saved") searchCriteria.isSaved = true;
    else if (type === "starred") searchCriteria.isStarred = true;

    const logs = await ChatLog.find(searchCriteria).sort({ createdAt: 1 });
    return res.status(200).json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: "History retrieval error" });
  }
});

/* --- UPDATE STATUS (SAVE / STAR) ENDPOINT --- */
app.patch("/api/chat/message/status", async (req, res) => {
  try {
    const { text, updateField, isLoggedIn, username } = req.body;
    
    if (isLoggedIn !== true || !username) {
      return res.status(403).json({ success: false, message: "Action restricted." });
    }

    const updatePayload = {};
    updatePayload[updateField] = true; 

    // Update only the item belonging to this user
    const result = await ChatLog.findOneAndUpdate(
      { username, text, role: "assistant" }, 
      updatePayload,
      { new: true }
    );

    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: "Status update error" });
  }
});