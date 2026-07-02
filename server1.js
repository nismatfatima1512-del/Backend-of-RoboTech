const express = require("express");
require("dotenv").config();
const dbURI = process.env.MONGODB_URI;
const cors = require("cors");
const mongoose = require("mongoose");

const Component = require("./models/components");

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

/* ================= CREATE COMPONENT ================= */
app.post("/api/components", async (req, res) => {
  try {
    const { title, category, description, usage, info, link } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        success: false,
        message: "Title and Category fields are required parameters"
      });
    }

    const component = new Component({
      title,
      category,
      description,
      usage,
      info,
      link
    });

    await component.save();

    res.status(201).json({
      success: true,
      message: "Component created successfully",
      data: component
    });

  } catch (error) {
    console.error("CREATE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create component"
    });
  }
});

/* ================= GET ALL COMPONENTS ================= */
app.get("/api/components", async (req, res) => {
  try {
    const components = await Component.find().sort({ _id: -1 });

    res.status(200).json({
      success: true,
      count: components.length,
      data: components
    });

  } catch (error) {
    console.error("GET ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch components"
    });
  }
});

/* ================= GET SINGLE ================= */
app.get("/api/components/:id", async (req, res) => {
  try {
    const component = await Component.findById(req.params.id);

    if (!component) {
      return res.status(404).json({
        success: false,
        message: "Component not found"
      });
    }

    res.status(200).json({
      success: true,
      data: component
    });

  } catch (error) {
    console.error("SINGLE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch component"
    });
  }
});

/* ================= UPDATE ================= */
app.put("/api/components/:id", async (req, res) => {
  try {
    const updated = await Component.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Component not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Component updated successfully",
      data: updated
    });

  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update component"
    });
  }
});

/* ================= DELETE ================= */
app.delete("/api/components/:id", async (req, res) => {
  try {
    const deleted = await Component.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Component not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Component deleted successfully"
    });

  } catch (error) {
    console.error("DELETE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete component"
    });
  }
});

/* ================= START SERVER ================= */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});