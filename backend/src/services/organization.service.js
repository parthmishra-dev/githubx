const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");
const Invitation = require("../models/invitation.model");
const User = require("../models/user.model");
const Repository = require("../models/repo.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");
const Activity = require("../models/activity.model");
const Notification = require("../models/notification.model");

class OrganizationService {
  async createOrganization({ name, description, avatar, visibility }, ownerId) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).substr(2, 5);

    const newOrg = await Organization.create({
      name,
      slug,
      description,
      avatar,
      visibility,
      owner: ownerId,
    });

    await OrganizationMember.create({
      organization: newOrg._id,
      user: ownerId,
      role: "owner"
    });

    realtimeService.io?.emit("organization:created", newOrg);

    await Activity.create({
      user: ownerId,
      actionType: "ORGANIZATION_CREATED",
      metadata: { organizationName: newOrg.name },
    });

    return newOrg;
  }

  async getOrganizationById(orgId) {
    const org = await Organization.findById(orgId);
    if (!org) return null;
    const members = await OrganizationMember.find({ organization: orgId }).populate("user", "username email");
    return { ...org.toObject(), members };
  }

  async updateOrganization(organizationId, updates) {
    const allowed = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.description !== undefined) allowed.description = updates.description;
    if (updates.avatar !== undefined) allowed.avatar = updates.avatar;
    if (updates.visibility !== undefined) allowed.visibility = updates.visibility;

    const organization = await Organization.findByIdAndUpdate(
      organizationId,
      allowed,
      { new: true }
    );
    if (!organization) throw new Error("Organization not found");
    return organization;
  }

  async deleteOrganization(organizationId) {
    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    const Team = require("../models/team.model");
    const TeamMember = require("../models/teamMember.model");
    const Permission = require("../models/permission.model");
    
    await OrganizationMember.deleteMany({ organization: organizationId });
    await Invitation.deleteMany({ organization: organizationId });
    
    const teamIds = await Team.find({ organization: organizationId }).distinct("_id");
    if (teamIds.length > 0) {
      await TeamMember.deleteMany({ team: { $in: teamIds } });
      await Permission.deleteMany({ team: { $in: teamIds } });
    }
    await Permission.deleteMany({ organization: organizationId });
    await Team.deleteMany({ organization: organizationId });
    
    const Repository = require("../models/repo.model");
    
    // Instead of unsetting organization which causes unique index duplicate key errors,
    // we should delete the repositories associated with the organization.
    await Repository.deleteMany({ organization: organizationId });

    await Organization.findByIdAndDelete(organizationId);
    realtimeService.io?.emit("organization:deleted", { organizationId });

    return true;
  }

  async getAllOrganizations(userId) {
    // Find all memberships for this user
    const memberships = await OrganizationMember.find({ user: userId }).populate("organization");
    
    // Extract the organization details and attach the user's role and members count
    const organizations = await Promise.all(memberships.map(async (m) => {
      if (!m.organization) return null;
      const org = m.organization.toObject ? m.organization.toObject() : m.organization;
      org.userRole = m.role;
      org.membersCount = await OrganizationMember.countDocuments({ organization: org._id });
      return org;
    }));
    
    return organizations.filter(org => org !== null);
  }

  async inviteMember(organizationId, senderId, targetIdentifier) {
    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    const recipient = await User.findOne({
      $or: [
        { username: targetIdentifier },
        { email: String(targetIdentifier || "").toLowerCase() },
      ],
    });
    if (!recipient) throw new Error("User not found");

    const existingMember = await OrganizationMember.findOne({ organization: organizationId, user: recipient._id });
    if (existingMember) throw new Error("User is already a member");

    const existingInvite = await Invitation.findOne({
      organization: organizationId,
      recipient: recipient._id,
      status: "pending"
    });
    if (existingInvite) throw new Error("Invitation already pending");

    const invitation = await Invitation.create({
      organization: organizationId,
      sender: senderId,
      recipient: recipient._id,
      email: recipient.email,
    });

    const notificationService = require("./notification.service");
    
    // Notify the recipient
    await notificationService.createNotification({
      recipient: recipient._id,
      sender: senderId,
      type: "MEMBER_INVITED",
      title: "Organization invitation",
      message: `You were invited to join ${org.name}.`,
      link: "/orgs",
      metadata: {
        organizationId,
        invitationId: invitation._id,
        entityId: invitation._id,
        entityType: "Invitation"
      },
    });

    // Notify the sender (as requested by user)
    await notificationService.createNotification({
      recipient: senderId,
      sender: senderId,
      type: "MEMBER_INVITED",
      title: "Invitation Sent",
      message: `You successfully invited ${recipient.username} to ${org.name}.`,
      metadata: {
        organizationId,
        invitationId: invitation._id,
        entityId: invitation._id,
        entityType: "Invitation"
      },
    });

    await Activity.create({
      user: senderId,
      actionType: "ORGANIZATION_MEMBER_INVITED",
      metadata: {
        organizationName: org.name,
        invitedUser: recipient.username,
      },
    });

    realtimeService.io?.to(recipient._id.toString()).emit("organization:invitation", invitation);

    return invitation;
  }

  async acceptInvitation(invitationId, userId) {
    const invitation = await Invitation.findById(invitationId);
    if (!invitation) throw new Error("Invitation not found");
    if (invitation.recipient.toString() !== userId) throw new Error("Unauthorized");
    if (invitation.status !== "pending") throw new Error("Invitation is not pending");
    
    if (invitation.expiresAt < Date.now()) {
      invitation.status = "expired";
      await invitation.save();
      throw new Error("Invitation expired");
    }

    invitation.status = "accepted";
    await invitation.save();

    await OrganizationMember.create({
      organization: invitation.organization,
      user: userId,
      role: "member"
    });

    await Activity.create({
      user: userId,
      actionType: "ORGANIZATION_MEMBER_JOINED",
      metadata: {
        organizationId: invitation.organization,
      },
    });

    realtimeService.io?.emit("organization:member-added", { organizationId: invitation.organization, userId });

    return await Organization.findById(invitation.organization);
  }

  async rejectInvitation(invitationId, userId) {
    const invitation = await Invitation.findById(invitationId);
    if (!invitation) throw new Error("Invitation not found");
    if (invitation.recipient.toString() !== userId) throw new Error("Unauthorized");
    
    invitation.status = "rejected";
    await invitation.save();

    return true;
  }

  async removeMember(organizationId, userIdToRemove) {
    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    if (org.owner.toString() === userIdToRemove) {
      throw new Error("Cannot remove the organization owner");
    }

    await OrganizationMember.deleteOne({ organization: organizationId, user: userIdToRemove });

    realtimeService.io?.emit("organization:member-removed", { organizationId, userId: userIdToRemove });

    return true;
  }

  async updateMemberRole(organizationId, userIdToUpdate, newRole) {
    const validRoles = ["admin", "member", "viewer"];
    if (!validRoles.includes(newRole)) throw new Error("Invalid role");

    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    if (org.owner.toString() === userIdToUpdate) {
      throw new Error("Cannot change the organization owner's role");
    }

    const member = await OrganizationMember.findOne({ organization: organizationId, user: userIdToUpdate });
    if (!member) throw new Error("Member not found");

    member.role = newRole;
    await member.save();

    realtimeService.io?.emit("organization:updated", org);

    return member;
  }

  async assignRepository(organizationId, repositoryId) {
    const org = await Organization.findById(organizationId);
    if (!org) throw new Error("Organization not found");

    const repo = await Repository.findById(repositoryId);
    if (!repo) throw new Error("Repository not found");

    if (repo.organization && repo.organization.toString() === organizationId) {
      throw new Error("Repository already assigned to this organization");
    }

    repo.organization = organizationId;
    repo.ownerType = "organization";
    await repo.save();

    if (!org.repositories.includes(repositoryId)) {
      org.repositories.push(repositoryId);
      await org.save();
    }

    realtimeService.io?.emit("organization:repository-added", { organizationId, repositoryId });

    return repo;
  }

  async getOrganizationRepositories(organizationId) {
    return await Repository.find({ organization: organizationId });
  }

  async getOrganizationMembers(organizationId) {
    return await OrganizationMember.find({ organization: organizationId })
      .populate("user", "username email avatar")
      .sort({ role: 1, createdAt: 1 });
  }

  async getPendingInvitations(userId) {
    return await Invitation.find({
      recipient: userId,
      status: "pending",
      expiresAt: { $gt: new Date() },
    })
      .populate("organization", "name description slug")
      .populate("sender", "username email")
      .sort({ createdAt: -1 });
  }

  async getOrganizationActivity(organizationId) {
    const orgObjectId = mongoose.Types.ObjectId.isValid(organizationId)
      ? new mongoose.Types.ObjectId(organizationId)
      : organizationId;

    return await Activity.find({
      $or: [
        { "metadata.organizationId": organizationId },
        { "metadata.organizationId": orgObjectId },
      ],
    })
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(30);
  }

  async getOrganizationTeams(organizationId) {
    const Team = require("../models/team.model");
    return await Team.find({ organization: organizationId });
  }
}

module.exports = new OrganizationService();
