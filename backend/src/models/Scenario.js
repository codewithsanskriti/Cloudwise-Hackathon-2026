import mongoose from "mongoose";

const scenarioSchema = new mongoose.Schema({
  name: { type: String, default: "Untitled scenario", trim: true },
  input: { type: mongoose.Schema.Types.Mixed, required: true },
  result: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });

export default mongoose.models.Scenario || mongoose.model("Scenario", scenarioSchema);
