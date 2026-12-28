const express = require("express");
const aiConversationController = require("../controllers/aiConversation.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();
router.use(authMiddleware);

router.get("/conversations/:repositoryId", aiConversationController.listConversations);
router.post("/conversations/:repositoryId", aiConversationController.createConversation);
router.get("/conversations/detail/:conversationId", aiConversationController.getConversation);
router.patch("/conversations/:conversationId/rename", aiConversationController.renameConversation);
router.patch("/conversations/:conversationId/pin", aiConversationController.pinConversation);
router.delete("/conversations/:conversationId", aiConversationController.deleteConversation);
router.get("/conversations/:repositoryId/search", aiConversationController.searchConversations);

module.exports = router;
