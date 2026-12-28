const Organization = require("../models/organization.model");
const Team = require("../models/team.model");
const Repository = require("../models/repo.model");
const OrganizationMember = require("../models/organizationMember.model");
const TeamMember = require("../models/teamMember.model");

/**
 * checkPermission: A generic middleware to check if user has a certain permission
 */
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
      }
      // Assuming req.user.permissions is an array of strings or the logic can be adapted
      const permissions = req.user.permissions || [];
      if (req.user.role === "admin" || permissions.includes(requiredPermission)) {
        return next();
      }
      return res.status(403).json({ success: false, message: "Forbidden: Missing permission " + requiredPermission });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: "Authorization failed" });
    }
  };
};

/**
 * authorizeOrganization: Middleware to verify if user has access to a specific organization.
 * Looks for req.params.organizationId
 */
const authorizeOrganization = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
    
    const organizationId = req.params.organizationId || req.body.organizationId;
    if (!organizationId) {
      return res.status(400).json({ success: false, message: "Organization ID is missing" });
    }

    const org = await Organization.findById(organizationId);
    if (!org) return res.status(404).json({ success: false, message: "Organization not found" });

    const isOwner = org.owner.toString() === req.user.id;
    const isMember = await OrganizationMember.findOne({ organization: organizationId, user: req.user.id });

    if (isOwner || isMember || req.user.role === "admin") {
      req.organization = org; // attach org to request
      return next();
    }
    
    return res.status(403).json({ success: false, message: "Forbidden: Not part of organization" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Authorization failed" });
  }
};

/**
 * authorizeTeam: Middleware to verify if user has access to a specific team.
 * Looks for req.params.teamId
 */
const authorizeTeam = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const teamId = req.params.teamId || req.body.teamId;
    if (!teamId) {
      return res.status(400).json({ success: false, message: "Team ID is missing" });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ success: false, message: "Team not found" });

    const isLead = team.teamLead && team.teamLead.toString() === req.user.id;
    const isMember = await TeamMember.findOne({ team: teamId, user: req.user.id });

    if (isLead || isMember || req.user.role === "admin") {
      req.team = team;
      return next();
    }

    // We can also check if the user is org owner if the team belongs to org
    if (team.organization) {
      const org = await Organization.findById(team.organization);
      if (org && org.owner.toString() === req.user.id) {
        req.team = team;
        return next();
      }
    }

    return res.status(403).json({ success: false, message: "Forbidden: Not part of team" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Authorization failed" });
  }
};

/**
 * authorizeRepository: Middleware to verify if user has access to a specific repository.
 * Looks for req.params.repositoryId or req.params.repoId
 */
const authorizeRepository = async (req, res, next) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });

    const repoId = req.params.repositoryId || req.params.repoId || req.body.repositoryId;
    if (!repoId) {
      return res.status(400).json({ success: false, message: "Repository ID is missing" });
    }

    const repo = await Repository.findById(repoId);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    if (repo.isPrivate === false) {
      req.repository = repo;
      return next();
    }

    const isOwner = repo.owner.toString() === req.user.id;
    const isCollaborator = repo.collaborators && repo.collaborators.some(c => c.user.toString() === req.user.id);

    if (isOwner || isCollaborator || req.user.role === "admin") {
      req.repository = repo;
      return next();
    }

    if (repo.organization) {
      const org = await Organization.findById(repo.organization);
      if (org) {
        const isOrgOwner = org.owner.toString() === req.user.id;
        const isOrgMember = await OrganizationMember.findOne({ organization: repo.organization, user: req.user.id });
        if (isOrgOwner || isOrgMember) {
          req.repository = repo;
          return next();
        }
      }
    }

    return res.status(403).json({ success: false, message: "Forbidden: Cannot access repository" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Authorization failed" });
  }
};

module.exports = {
  checkPermission,
  authorizeOrganization,
  authorizeTeam,
  authorizeRepository,
};
