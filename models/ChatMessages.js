const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema({
  username: { type: String, required: true }, 
  sessionId: { type: String, required: true },
  role: { type: String, enum: ["user", "assistant"], required: true },
  text: { type: String, required: true },
  isSaved: { type: Boolean, default: false },
  isStarred: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ChatMessage", chatMessageSchema);