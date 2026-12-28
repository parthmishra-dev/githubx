/**
 * @swagger
 * tags:
 *   name: Checkout
 *   description: Checkout management API
 */
const express = require("express");

const router = express.Router();

const checkoutController = require("../controllers/checkout.controller");

const authMiddleware = require("../middleware/auth.middleware");


/**
 * @swagger
 * /api/checkout/switch:
 *   post:
 *     summary: POST /switch
 *     tags: [Checkout]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/switch",
  authMiddleware,
  checkoutController.switchBranch
);

module.exports = router;