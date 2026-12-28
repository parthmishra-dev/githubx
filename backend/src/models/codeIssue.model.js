const mongoose = require("mongoose");

const codeIssueSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    file: {
      type: String, // e.g., 'src/controllers/auth.js'
      required: true,
    },
    lineNumber: {
      type: Number,
      default: 0,
    },
    category: {
      type: String, // 'security', 'performance', 'maintainability', 'dead-code'
      required: true,
    },
    severity: {
      type: String, // 'low', 'medium', 'high', 'critical'
      required: true,
    },
    explanation: {
      type: String,
      required: true,
    },
    suggestedFix: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CodeIssue", codeIssueSchema);
