const express = require("express");
const labelController = require("../controllers/label.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware, labelController.createLabel);
router.get("/repository/:repositoryId", labelController.getLabels);
router.put("/:id", authMiddleware, labelController.updateLabel);
router.delete("/:id", authMiddleware, labelController.deleteLabel);

module.exports = router;
