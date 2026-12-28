const Label = require("../models/label.model");
const Repository = require("../models/repo.model");

const createLabel = async (req, res) => {
  try {
    const { name, color, description, repositoryId } = req.body;
    
    const repo = await Repository.findById(repositoryId);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    const existingLabel = await Label.findOne({ name, repository: repositoryId });
    if (existingLabel) {
      return res.status(400).json({ success: false, message: "Label already exists in this repository" });
    }

    const label = await Label.create({
      name,
      color,
      description,
      repository: repositoryId,
      createdBy: req.user.id
    });

    return res.status(201).json({ success: true, label });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getLabels = async (req, res) => {
  try {
    const { repositoryId } = req.params;
    const labels = await Label.find({ repository: repositoryId });
    return res.status(200).json({ success: true, labels });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateLabel = async (req, res) => {
  try {
    const label = await Label.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ success: true, label });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteLabel = async (req, res) => {
  try {
    await Label.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "Label deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createLabel,
  getLabels,
  updateLabel,
  deleteLabel
};
