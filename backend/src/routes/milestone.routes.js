const express = require("express");
const milestoneController = require("../controllers/milestone.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware, milestoneController.createMilestone);
router.get("/repository/:repositoryId", milestoneController.getMilestones);
router.put("/:id", authMiddleware, milestoneController.updateMilestone);
router.delete("/:id", authMiddleware, milestoneController.deleteMilestone);

module.exports = router;
