import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { estimateScenario, compareScenarios } from "./engine.js";
import Scenario from "./models/Scenario.js";

const app = express();
const PORT = process.env.PORT || 5001;
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Cloudwise API", database: mongoose.connection.readyState === 1 ? "connected" : "demo-mode" });
});

app.post("/api/recommend", (req, res) => {
  try {
    const result = estimateScenario(req.body || {});
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.post("/api/compare", (req, res) => {
  try {
    const { scenarioA, scenarioB } = req.body || {};
    if (!scenarioA || !scenarioB) return res.status(400).json({ success: false, message: "scenarioA and scenarioB are required." });
    res.json({ success: true, data: compareScenarios(scenarioA, scenarioB) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.post("/api/scenarios", async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: "Database is not connected. Add MONGODB_URI to enable saved scenarios." });
  }
  try {
    const input = req.body?.input || {};
    const result = estimateScenario(input);
    const saved = await Scenario.create({ name: req.body?.name || "Untitled scenario", input, result });
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.get("/api/scenarios", async (_req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json({ success: true, data: [], mode: "demo" });
  const data = await Scenario.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json({ success: true, data });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error." });
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("MongoDB connected");
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);
    }
  } else {
    console.log("MONGODB_URI not set: running in demo mode (calculations/API still work).");
  }
  app.listen(PORT, () => console.log(`Cloudwise API running on port ${PORT}`));
}
start();
