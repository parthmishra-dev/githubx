/**
 * @swagger
 * tags:
 *   name: Webhook
 *   description: Webhook management API
 */
const express = require("express");
const { handleWebhook } = require("../controllers/webhook.controller");

const router = express.Router();


/**
 * @swagger
 * /api/webhook:
 *   post:
 *     summary: POST /
 *     tags: [Webhook]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/", handleWebhook);

module.exports = router;
