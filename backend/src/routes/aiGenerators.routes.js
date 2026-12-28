const express = require("express");
const aiGeneratorsController = require("../controllers/aiGenerators.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/generate-issues", aiGeneratorsController.generateIssuesFromTodos);
router.post("/plan-sprint", aiGeneratorsController.planSprint);
router.post("/generate-release-notes", aiGeneratorsController.generateReleaseNotes);

module.exports = router;
