const Team = require("../models/team.model");
const TeamMember = require("../models/teamMember.model");
const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");
const Repository = require("../models/repo.model");
const User = require("../models/user.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");
const rbacService = require("./rbac.service");
const Permission = require("../models/permission.model");
const Activity = require("../models/activity.model");

class TeamService {
  async createTeam({ name, description, organizationId, visibility }, creatorId) {
    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    const creatorMembership = await OrganizationMember.findOne({
      organization: organizationId,
      user: creatorId,
    });
    const creatorRole = creatorMembership?.role || (org.owner.toString() === creatorId ? "owner" : null);
    if (!["owner", "admin"].includes(creatorRole)) {
      throw new Error("Only organization owners or admins can create teams");
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).substr(2, 5);

    const team = await Team.create({
      name,
      slug,
      description,
      organization: organizationId,
      visibility,
      teamLead: creatorId,
    });

    await TeamMember.create({
      team: team._id,
      user: creatorId,
      role: "lead"
    });

    if (!org.teams) org.teams = [];
    org.teams.push(team._id);
    await org.save();

    realtimeService.io?.emit("team:created", team);

    await Activity.create({
      user: creatorId,
      actionType: "TEAM_CREATED",
      metadata: {
        organizationId,
        teamId: team._id,
        teamName: team.name,
      },
    });

    return team;
  }

  async getTeamById(teamId) {
    const team = await Team.findById(teamId);
    if (!team) return null;
    const members = await TeamMember.find({ team: teamId }).populate("user", "username email");
    return { ...team.toObject(), members };
  }

  async updateTeam(teamId, updates) {
    const allowed = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.description !== undefined) allowed.description = updates.description;
    if (updates.visibility !== undefined) allowed.visibility = updates.visibility;

    const team = await Team.findByIdAndUpdate(teamId, allowed, { new: true });
    if (!team) throw new Error("Team not found");
    return team;
  }

  async deleteTeam(teamId) {
    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    await Promise.all([
      TeamMember.deleteMany({ team: teamId }),
      Permission.deleteMany({ team: teamId }),
      Organization.updateOne({ _id: team.organization }, { $pull: { teams: teamId } }),
      Repository.updateMany({ teams: teamId }, { $pull: { teams: teamId, reviewerTeams: teamId } }),
      Team.updateMany({ subTeams: teamId }, { $pull: { subTeams: teamId } }),
    ]);

    await Team.findByIdAndDelete(teamId);
    realtimeService.io?.emit("team:deleted", { teamId });

    return true;
  }

  async getAllTeams(userId) {
    const memberships = await TeamMember.find({ user: userId }).populate("team");
    const teams = await Promise.all(memberships.map(async m => {
      if (!m.team) return null;
      const team = m.team.toObject ? m.team.toObject() : m.team;
      team.userRole = m.role;
      team.memberCount = await TeamMember.countDocuments({ team: team._id });
      return team;
    }));
    return teams.filter(team => team !== null);
  }

  async addMember(teamId, targetIdentifier) {
    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    const org = await Organization.findById(team.organization);
    if (!org) throw new Error("Organization not found");

    const user = await User.findOne({
      $or: [
        { username: targetIdentifier },
        { email: String(targetIdentifier || "").toLowerCase() },
      ],
    });
    if (!user) throw new Error("User not found");

    // Must be in the parent organization first
    const isOrgMember = await OrganizationMember.findOne({ organization: org._id, user: user._id });
    if (!isOrgMember && org.owner.toString() !== user._id.toString()) {
      throw new Error("User must be invited to the Organization before being added to a Team");
    }

    const isTeamMember = await TeamMember.findOne({ team: teamId, user: user._id });
    if (isTeamMember) {
      throw new Error("User is already in this team");
    }

    await TeamMember.create({ team: teamId, user: user._id, role: "developer" });

    await Activity.create({
      user: user._id,
      actionType: "TEAM_MEMBER_ADDED",
      metadata: {
        organizationId: org._id,
        teamId,
        teamName: team.name,
      },
    });

    realtimeService.io?.emit("team:member-added", { teamId, userId: user._id });

    return team;
  }

  async removeMember(teamId, userId) {
    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    if (team.teamLead.toString() === userId) {
      throw new Error("Cannot remove the team lead");
    }

    await TeamMember.deleteOne({ team: teamId, user: userId });

    return true;
  }

  async updateMemberRole(teamId, userId, newRole) {
    const validRoles = ["maintainer", "developer", "viewer"];
    if (!validRoles.includes(newRole)) throw new Error("Invalid team role");

    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    if (team.teamLead.toString() === userId) {
      throw new Error("Cannot change team lead's role via this endpoint");
    }

    const member = await TeamMember.findOne({ team: teamId, user: userId });
    if (!member) throw new Error("Member not found in team");

    member.role = newRole;
    await member.save();

    return member;
  }

  async assignRepository(teamId, repositoryId, permission = "read", grantedBy) {
    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    const repo = await Repository.findById(repositoryId);
    if (!repo) throw new Error("Repository not found");

    if (repo.organization && repo.organization.toString() !== team.organization.toString()) {
      throw new Error("Repository belongs to a different organization");
    }

    if (!team.repositories.includes(repositoryId)) {
      team.repositories.push(repositoryId);
      await team.save();
    }

    if (!repo.teams.includes(teamId)) {
      repo.teams.push(teamId);
      await repo.save();
    }

    const permissionDoc = await rbacService.assignPermission({
      repositoryId,
      teamId,
      permissions: [permission],
    }, grantedBy || team.teamLead);

    team.permissions = permission;
    await team.save();

    await Activity.create({
      user: grantedBy || team.teamLead,
      actionType: "TEAM_REPOSITORY_ACCESS_GRANTED",
      targetRepo: repositoryId,
      metadata: {
        organizationId: team.organization,
        teamId,
        teamName: team.name,
        permission,
      },
    });

    realtimeService.io?.emit("team:repository-added", { teamId, repositoryId });

    return { team, permission: permissionDoc };
  }

  async removeRepository(teamId, repositoryId) {
    const team = await Team.findById(teamId);
    if (!team) throw new Error("Team not found");

    const repo = await Repository.findById(repositoryId);
    
    team.repositories = team.repositories.filter(r => r.toString() !== repositoryId);
    await team.save();

    if (repo) {
      repo.teams = repo.teams.filter(t => t.toString() !== teamId);
      await repo.save();
    }

    return true;
  }

  async createSubTeam(parentTeamId, { name, description, visibility }, creatorId) {
    const parentTeam = await Team.findById(parentTeamId);
    if (!parentTeam) throw new Error("Parent team not found");

    const subTeam = await this.createTeam({
      name,
      description,
      organizationId: parentTeam.organization,
      visibility
    }, creatorId);

    subTeam.parentTeam = parentTeam._id;
    await subTeam.save();

    parentTeam.subTeams.push(subTeam._id);
    await parentTeam.save();

    return subTeam;
  }

  async getTeamRepositories(teamId) {
    const team = await Team.findById(teamId).populate("repositories");
    if (!team) return [];

    const permissions = await Permission.find({
      team: teamId,
      repository: { $in: team.repositories.map((repo) => repo._id || repo) },
    }).lean();

    return team.repositories.map((repo) => {
      const repoObj = repo.toObject ? repo.toObject() : repo;
      const permission = permissions.find((p) => p.repository.toString() === repoObj._id.toString());
      repoObj.permission = permission?.permissions?.includes("admin")
        ? "admin"
        : permission?.permissions?.includes("maintain")
          ? "maintain"
          : permission?.permissions?.includes("write")
            ? "write"
            : "read";
      return repoObj;
    });
  }

  async getTeamMembers(teamId) {
    const members = await TeamMember.find({ team: teamId }).populate("user", "username email");
    return members;
  }
}

module.exports = new TeamService();
