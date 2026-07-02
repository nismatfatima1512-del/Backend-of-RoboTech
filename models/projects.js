const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true }, // Basic, Intermediate, Advanced
  description: String,
  components: [String], // Components details with Quantity
  wiring: [String],     // Wiring structural info
  libraries: [String],  // Libraries list along with reasons
  link: String
});

module.exports = mongoose.model("Project", projectSchema);