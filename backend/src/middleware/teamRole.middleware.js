const Team = require("../models/team.model");
const TeamMember = require("../models/teamMember.model");
const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");

const checkTeamRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const teamId = req.params.teamId || req.body.teamId;
      if (!teamId) {
        return res.status(400).json({ success: false, message: "Team ID is required" });
      }

      const team = await Team.findById(teamId);
      if (!team) {
        return res.status(404).json({ success: false, message: "Team not found" });
      }

      const org = await Organization.findById(team.organization);
      if (!org) {
        return res.status(404).json({ success: false, message: "Parent Organization not found" });
      }

      const userId = req.user.id;

      // Organization Owners override team-level roles
      if (org.owner.toString() === userId) {
        req.team = team;
        req.teamRole = "lead"; // Inherited max privilege
        return next();
      }

      const orgMember = await OrganizationMember.findOne({ organization: org._id, user: userId });
      if (orgMember && orgMember.role === "admin") {
        req.team = team;
        req.teamRole = "lead";
        return next();
      }

      // Check Team level role
      const teamMember = await TeamMember.findOne({ team: teamId, user: userId });
      if (!teamMember && team.teamLead.toString() !== userId) {
        return res.status(403).json({ success: false, message: "Not a member of this team" });
      }

      let userRole = teamMember ? teamMember.role : "lead";

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ 
          success: false, 
          message: `Insufficient team permissions. Requires one of: ${allowedRoles.join(', ')}` 
        });
      }

      req.team = team;
      req.teamRole = userRole;
      next();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Server error checking team role" });
    }
  };
};

module.exports = {
  isTeamLead: checkTeamRole(["lead"]),
  isTeamMaintainer: checkTeamRole(["lead", "maintainer"]),
  isTeamMember: checkTeamRole(["lead", "maintainer", "developer"]),
  canViewTeam: checkTeamRole(["lead", "maintainer", "developer", "viewer"]),
};
