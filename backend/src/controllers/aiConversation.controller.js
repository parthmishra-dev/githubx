const AiConversation = require("../models/aiConversation.model");

class AiConversationController {
  /** List all conversations for a user in a repo */
  async listConversations(req, res) {
    try {
      const { repositoryId } = req.params;
      const conversations = await AiConversation.find({
        repository: repositoryId,
        user: req.user.id,
        archived: { $ne: true },
      })
        .select("title pinned updatedAt createdAt")
        .sort({ pinned: -1, updatedAt: -1 })
        .lean();
      return res.status(200).json({ success: true, conversations });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Get a single conversation with full messages */
  async getConversation(req, res) {
    try {
      const conversation = await AiConversation.findOne({
        _id: req.params.conversationId,
        user: req.user.id,
      }).lean();
      if (!conversation) return res.status(404).json({ success: false, message: "Conversation not found" });
      return res.status(200).json({ success: true, conversation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Create a new empty conversation */
  async createConversation(req, res) {
    try {
      const { repositoryId } = req.params;
      const { title } = req.body;
      const conversation = await AiConversation.create({
        repository: repositoryId,
        user: req.user.id,
        title: title || "New Conversation",
        messages: [{ role: "system", content: "You are a helpful AI Repository Assistant." }],
      });
      return res.status(201).json({ success: true, conversation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Rename a conversation */
  async renameConversation(req, res) {
    try {
      const { title } = req.body;
      if (!title) return res.status(400).json({ success: false, message: "Title is required" });
      const conversation = await AiConversation.findOneAndUpdate(
        { _id: req.params.conversationId, user: req.user.id },
        { title },
        { new: true }
      );
      if (!conversation) return res.status(404).json({ success: false, message: "Not found" });
      return res.status(200).json({ success: true, conversation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Toggle pin on a conversation */
  async pinConversation(req, res) {
    try {
      const conversation = await AiConversation.findOne({ _id: req.params.conversationId, user: req.user.id });
      if (!conversation) return res.status(404).json({ success: false, message: "Not found" });
      conversation.pinned = !conversation.pinned;
      await conversation.save();
      return res.status(200).json({ success: true, pinned: conversation.pinned });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Delete a conversation */
  async deleteConversation(req, res) {
    try {
      const result = await AiConversation.findOneAndDelete({ _id: req.params.conversationId, user: req.user.id });
      if (!result) return res.status(404).json({ success: false, message: "Not found" });
      return res.status(200).json({ success: true, message: "Deleted" });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /** Search conversations by message content */
  async searchConversations(req, res) {
    try {
      const { repositoryId } = req.params;
      const { q } = req.query;
      if (!q) return res.status(400).json({ success: false, message: "Query parameter 'q' is required" });

      const conversations = await AiConversation.find({
        repository: repositoryId,
        user: req.user.id,
        "messages.content": { $regex: q, $options: "i" },
      })
        .select("title pinned updatedAt")
        .sort({ updatedAt: -1 })
        .lean();

      return res.status(200).json({ success: true, conversations });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new AiConversationController();
