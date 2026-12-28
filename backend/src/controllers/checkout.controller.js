const checkoutService = require("../services/checkout.service");

class CheckoutController {
  async switchBranch(req, res) {
    try {
      const { repositoryId, branchName } = req.body;

      if (!repositoryId || !branchName) {
        return res.status(400).json({
          success: false,
          message: "repositoryId and branchName are required",
        });
      }

      const result = await checkoutService.switchBranch(repositoryId, branchName);

      return res.status(200).json({
        success: true,
        message: "Branch switched successfully",
        data: result,
      });
    } catch (error) {
      if (error.message === "Branch not found" || error.message === "Repository not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to switch branch",
        error: error.message,
      });
    }
  }
}

module.exports = new CheckoutController();