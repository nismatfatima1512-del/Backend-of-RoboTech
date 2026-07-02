const mongoose = require("mongoose");

const componentSchema = new mongoose.Schema({
  title: String,
  category: String,
  description: String,
  usage: [String],
  info: [String],
  link: String
});

module.exports = mongoose.model("Component", componentSchema);