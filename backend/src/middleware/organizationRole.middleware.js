const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");

const checkOrgRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const organizationId = req.params.organizationId || req.body.organizationId;
      if (!organizationId) {
        return res.status(400).json({ success: false, message: "Organization ID is required" });
      }

      const org = await Organization.findById(organizationId);
      if (!org) {
        return res.status(404).json({ success: false, message: "Organization not found" });
      }

      // Check if user is member
      const member = await OrganizationMember.findOne({ organization: organizationId, user: req.user.id });
      
      if (!member && org.owner.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: "Not a member of this organization" });
      }

      let userRole = member ? member.role : "owner";

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ 
          success: false, 
          message: `Insufficient permissions. Requires one of: ${allowedRoles.join(', ')}` 
        });
      }

      req.organization = org;
      req.orgRole = userRole;
      next();
    } catch (error) {
      console.error("checkOrgRole Error:", error);
      return res.status(500).json({ success: false, message: "Server error checking organization role" });
    }
  };
};

module.exports = {
  isOrganizationOwner: checkOrgRole(["owner"]),
  isOrganizationAdmin: checkOrgRole(["owner", "admin"]),
  isOrganizationMember: checkOrgRole(["owner", "admin", "member"]),
  canViewOrganization: checkOrgRole(["owner", "admin", "member", "viewer"]),
};
