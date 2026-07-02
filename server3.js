const express = require("express");
require("dotenv").config();
const cors = require("cors");
const mongoose = require("mongoose");

const Component = require("./models/components");
const Project = require("./models/projects"); // Imported new project model

const app = express();
const PORT = 3001;

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= CONNECT MONGODB ================= */
const dbURI = process.env.MONGODB_URI;
mongoose.connect(dbURI)
  .then(() => console.log("Connected securely to MongoDB"))
  .catch(err => console.error("Database Connection failure:", err));

/* ==========================================================================
   COMPONENTS ENDPOINTS
   ========================================================================== */
app.post("/api/components", async (req, res) => {
  try {
    const { title, category, description, usage, info, link } = req.body;
    if (!title || !category) return res.status(400).json({ success: false, message: "Title and Category are required" });
    const component = new Component({ title, category, description, usage, info, link });
    await component.save();
    res.status(201).json({ success: true, message: "Component created", data: component });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create component" });
  }
});

app.get("/api/components", async (req, res) => {
  try {
    const components = await Component.find().sort({ _id: -1 });
    res.status(200).json({ success: true, data: components });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch components" });
  }
});

app.put("/api/components/:id", async (req, res) => {
  try {
    const updated = await Component.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Not found" });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update" });
  }
});

app.delete("/api/components/:id", async (req, res) => {
  try {
    const deleted = await Component.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Not found" });
    res.status(200).json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete" });
  }
});


/* ==========================================================================
   ROBOTICS PROJECTS ENDPOINTS (NEW STRUCTURAL RULES)
   ========================================================================== */
app.post("/api/projects", async (req, res) => {
  try {
    const { title, category, description, components, wiring, libraries, link } = req.body;
    if (!title || !category) {
      return res.status(400).json({ success: false, message: "Title and Category fields are required parameters" });
    }
    const project = new Project({ title, category, description, components, wiring, libraries, link });
    await project.save();
    res.status(201).json({ success: true, message: "Project registered successfully", data: project });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to create project blueprint" });
  }
});

app.get("/api/projects", async (req, res) => {
  try {
    const projects = await Project.find().sort({ _id: -1 });
    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch projects metadata" });
  }
});

app.get("/api/projects/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not identified" });
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error running query lookup" });
  }
});

app.put("/api/projects/:id", async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, message: "Project data target missing" });
    res.status(200).json({ success: true, message: "Project metadata modifications saved", data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to push schema update" });
  }
});

app.delete("/api/projects/:id", async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Project allocation clear" });
    res.status(200).json({ success: true, message: "Project structure deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Purge sequence failure" });
  }
});

/* ================= START SERVER ================= */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});