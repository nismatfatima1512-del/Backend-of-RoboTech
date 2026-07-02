const express = require("express");
const router = express.Router();
const ChatMessage = require("../models/ChatMessages");
const verifyToken = require("../middleware/auth");

// Secure Message Processing
router.post("/chat", verifyToken, async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    const activeUser = req.user.email; // Extracted automatically from secure token context

    const userPrompt = new ChatMessage({
      username: activeUser,
      sessionId,
      role: "user",
      text: message
    });
    await userPrompt.save();

    const systemReplyText = `Thank you for asking about robotics! Regarding your prompt: "${message}", here is a premium structural outline to start building or parsing code.`;

    const botResponse = new ChatMessage({
      username: activeUser,
      sessionId,
      role: "assistant",
      text: systemReplyText
    });
    await botResponse.save();

    res.json({ success: true, data: systemReplyText });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to compile session message rows." });
  }
});

// Secure History Retrieval
router.get("/chat/history", verifyToken, async (req, res) => {
  try {
    const { type } = req.query;
    const activeUser = req.user.email;

    let queryFilter = { username: activeUser };
    if (type === "saved") queryFilter.isSaved = true;
    if (type === "starred") queryFilter.isStarred = true;

    const targetedRecords = await ChatMessage.find(queryFilter).sort({ createdAt: 1 });
    res.json({ success: true, data: targetedRecords });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to read internal history logs." });
  }
});

module.exports = router;