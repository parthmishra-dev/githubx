const UserFilter = require("../models/userFilter.model");

const saveFilter = async (req, res) => {
  try {
    const { name, query, repositoryId } = req.body;
    
    const filter = await UserFilter.create({
      name,
      query,
      repository: repositoryId,
      user: req.user.id
    });

    return res.status(201).json({ success: true, filter });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getFilters = async (req, res) => {
  try {
    const { repositoryId } = req.params;
    const filters = await UserFilter.find({ repository: repositoryId, user: req.user.id });
    return res.status(200).json({ success: true, filters });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFilter = async (req, res) => {
  try {
    const filter = await UserFilter.findById(req.params.id);
    if (!filter) return res.status(404).json({ success: false, message: "Not found" });
    if (filter.user.toString() !== req.user.id) return res.status(403).json({ success: false, message: "Unauthorized" });

    await UserFilter.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: "Filter deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  saveFilter,
  getFilters,
  deleteFilter
};
