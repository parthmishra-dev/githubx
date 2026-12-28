const Milestone = require("../models/milestone.model");
const Repository = require("../models/repo.model");

const createMilestone = async (req, res) => {
  try {
    const { title, description, dueDate, repositoryId } = req.body;
    
    const repo = await Repository.findById(repositoryId);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    const milestone = await Milestone.create({
      title,
      description,
      dueDate,
      repository: repositoryId,
      creator: req.user.id
    });

    return res.status(201).json({ success: true, milestone });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMilestones = async (req, res) => {
  try {
    const { repositoryId } = req.params;
    const milestones = await Milestone.find({ repository: repositoryId }).sort({ dueDate: 1 });
    return res.status(200).json({ success: true, milestones });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ success: true, milestone });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteMilestone = async (req, res) => {
  try {
    await Milestone.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "Milestone deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createMilestone,
  getMilestones,
  updateMilestone,
  deleteMilestone
};
