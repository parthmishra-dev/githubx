const mongoose = require("mongoose");

const webhookSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository" },
    url: { type: String, required: true },
    events: [{ type: String }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Webhook || mongoose.model("Webhook", webhookSchema);
