const mongoose = require("mongoose");

const codeTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String, // 'controller', 'service', 'route', 'react-component', 'test', 'workflow'
      required: true,
    },
    framework: {
      type: String, // 'express', 'react', 'mongoose', 'jest', 'github-actions'
      required: true,
    },
    template: {
      type: String, // The actual template string with {{ variables }}
      required: true,
    },
    variables: [
      {
        type: String, // e.g., 'ModelName', 'ControllerName', 'Fields'
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CodeTemplate", codeTemplateSchema);
