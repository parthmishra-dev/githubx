const mongoose = require("mongoose");

const postmortemSchema = new mongoose.Schema(
  {
    incident: { type: mongoose.Schema.Types.ObjectId, ref: "Incident", required: true, unique: true },
    summary: { type: String, required: true },
    rootCause: { type: String, required: true },
    impact: { type: String, required: true },
    lessonsLearned: [{ type: String }],
    actionItems: [{ type: String }]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Postmortem", postmortemSchema);
