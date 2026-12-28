const express = require("express");
const userFilterController = require("../controllers/userFilter.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/", authMiddleware, userFilterController.saveFilter);
router.get("/repository/:repositoryId", authMiddleware, userFilterController.getFilters);
router.delete("/:id", authMiddleware, userFilterController.deleteFilter);

module.exports = router;
