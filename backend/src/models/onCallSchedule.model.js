const mongoose = require("mongoose");

const onCallScheduleSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    
    rotationRules: {
      type: String, // e.g., "WEEKLY", "DAILY"
      default: "WEEKLY"
    },
    
    activeResponder: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("OnCallSchedule", onCallScheduleSchema);
