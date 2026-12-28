const Permission = require("../models/permission.model");
const Repository = require("../models/repo.model");
const Organization = require("../models/organization.model");
const Team = require("../models/team.model");
const User = require("../models/user.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");
const OrganizationMember = require("../models/organizationMember.model");
const TeamMember = require("../models/teamMember.model");

class RBACService {
  hasPermission(permissions, requiredPermission) {
    const hierarchy = {
      read: 1,
      write: 2,
      maintain: 3,
      admin: 4,
    };

    if (permissions.includes("admin")) return true;
    if (permissions.includes(requiredPermission)) return true;

    const requiredLevel = hierarchy[requiredPermission];
    if (!requiredLevel) return permissions.includes(requiredPermission);

    return permissions.some((permission) => (hierarchy[permission] || 0) >= requiredLevel);
  }

  async assignPermission({ repositoryId, userId, teamId, permissions, branchPolicies }, creatorId) {
    const query = { repository: repositoryId };
    if (userId) query.user = userId;
    if (teamId) query.team = teamId;

    let permissionDoc = await Permission.findOne(query);

    if (permissionDoc) {
      if (permissions) permissionDoc.permissions = permissions;
      if (branchPolicies) permissionDoc.branchPolicies = branchPolicies;
      await permissionDoc.save();
    } else {
      permissionDoc = await Permission.create({
        repository: repositoryId,
        user: userId,
        team: teamId,
        permissions: permissions || ["read"],
        branchPolicies: branchPolicies || [],
        createdBy: creatorId
      });
    }

    realtimeService.io?.emit("permission:updated", permissionDoc);
    return permissionDoc;
  }

  async revokePermission(permissionId) {
    const permission = await Permission.findById(permissionId);
    if (!permission) throw new Error("Permission not found");

    await Permission.findByIdAndDelete(permissionId);
    return true;
  }

  async validateRepositoryAccess(repositoryId, userId, requiredPermission = "read") {
    // 1. Check Owner/Organization
    const repo = await Repository.findById(repositoryId);
    if (!repo) throw new Error("Repository not found");

    // If repo is public and request is just read
    if (repo.visibility === "public" && requiredPermission === "read") return true;

    if (repo.owner && repo.owner.toString() === userId) return true;

    if (repo.organization) {
      const org = await Organization.findById(repo.organization);
      if (org) {
        if (org.owner.toString() === userId) return true;
        const orgMember = await OrganizationMember.findOne({ organization: org._id, user: userId });
        if (orgMember && ["admin", "owner"].includes(orgMember.role)) return true;
      }
    }

    // 2. Check Team Permissions
    if (repo.teams && repo.teams.length > 0) {
      const teamMembers = await TeamMember.find({ user: userId, team: { $in: repo.teams } });
      if (teamMembers.length > 0) {
        // Broad team access granted. For stricter systems, we would check Team-specific Permissions schema here.
        const teamIds = teamMembers.map((member) => member.team);
        const teamPermissions = await Permission.find({
          repository: repositoryId,
          team: { $in: teamIds },
        });

        for (const permissionDoc of teamPermissions) {
          if (this.hasPermission(permissionDoc.permissions, requiredPermission)) {
            return true;
          }
        }

        if (requiredPermission === "read") return true;
      }
    }

    // 3. Check Explicit Document Permissions
    const explicitPerms = await Permission.find({ repository: repositoryId, user: userId });
    for (const p of explicitPerms) {
      if (this.hasPermission(p.permissions, requiredPermission)) {
        return true;
      }
    }

    throw new Error(`Access denied. Missing ${requiredPermission} permission.`);
  }

  async validateBranchProtection(repositoryId, branchName, userId) {
    const permissions = await Permission.find({ repository: repositoryId });
    
    for (const p of permissions) {
      if (p.branchPolicies && p.branchPolicies.length > 0) {
        const policy = p.branchPolicies.find(b => b.branch === branchName);
        if (policy && policy.protected) {
          if (policy.restrictDirectPush) {
            throw new Error(`Direct push to protected branch '${branchName}' is restricted.`);
          }
          return policy;
        }
      }
    }
    return true; // Not protected
  }

  async validatePullRequestApproval(pullRequest, repositoryId) {
    const repo = await Repository.findById(repositoryId);
    if (!repo) throw new Error("Repository not found");

    let requiredApprovals = repo.requiredReviewers || 0;

    // Check specific branch protection rules
    const permissions = await Permission.find({ repository: repositoryId });
    for (const p of permissions) {
      if (p.branchPolicies) {
        const policy = p.branchPolicies.find(b => b.branch === pullRequest.targetBranch);
        if (policy && policy.protected) {
          requiredApprovals = Math.max(requiredApprovals, policy.requiredApprovals || 0);
        }
      }
    }

    if (requiredApprovals > 0) {
      const approvals = pullRequest.reviews ? pullRequest.reviews.filter(r => r.state === "APPROVED").length : 0;
      if (approvals < requiredApprovals) {
        throw new Error(`Branch protection requires at least ${requiredApprovals} approvals.`);
      }
    }

    return true;
  }

  async validateWorkflowAccess(repositoryId, userId) {
    // Basic wrapper, expands on validateRepositoryAccess
    return await this.validateRepositoryAccess(repositoryId, userId, "workflow");
  }

  async validateDeploymentAccess(repositoryId, userId) {
    // Basic wrapper
    return await this.validateRepositoryAccess(repositoryId, userId, "deploy");
  }

  async getRepositoryPolicies(repositoryId) {
    return await Permission.find({ repository: repositoryId }).populate("user", "username").populate("team", "name");
  }

  async updateBranchProtection(repositoryId, branchName, policies, creatorId) {
    // Upsert a permission document for the repository itself (no user/team attached)
    let perm = await Permission.findOne({ repository: repositoryId, user: { $exists: false }, team: { $exists: false } });
    
    if (!perm) {
      perm = new Permission({
        repository: repositoryId,
        createdBy: creatorId,
        branchPolicies: []
      });
    }

    const existingIndex = perm.branchPolicies.findIndex(b => b.branch === branchName);
    if (existingIndex >= 0) {
      perm.branchPolicies[existingIndex] = { ...perm.branchPolicies[existingIndex].toObject(), ...policies, branch: branchName };
    } else {
      perm.branchPolicies.push({ branch: branchName, ...policies });
    }

    await perm.save();
    realtimeService.io?.emit("repository:protected", { repositoryId, branchName });
    return perm;
  }
}

module.exports = new RBACService();
