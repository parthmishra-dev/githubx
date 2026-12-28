const organizationService = require("../services/organization.service");

class OrganizationController {
  async createOrganization(req, res) {
    try {
      const org = await organizationService.createOrganization(req.body, req.user.id);
      return res.status(201).json({ success: true, organization: org });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationById(req, res) {
    try {
      const org = await organizationService.getOrganizationById(req.params.organizationId);
      if (!org) return res.status(404).json({ success: false, message: "Organization not found" });
      return res.status(200).json({ success: true, organization: org });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAllOrganizations(req, res) {
    try {
      const orgs = await organizationService.getAllOrganizations(req.user.id);
      return res.status(200).json({ success: true, organizations: orgs });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateOrganization(req, res) {
    try {
      const organization = await organizationService.updateOrganization(
        req.params.organizationId,
        req.body
      );
      return res.status(200).json({ success: true, message: "Organization updated", organization });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteOrganization(req, res) {
    try {
      await organizationService.deleteOrganization(req.params.organizationId);
      return res.status(200).json({ success: true, message: "Organization deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async inviteMember(req, res) {
    try {
      const { targetUsername, email } = req.body;
      const invitation = await organizationService.inviteMember(
        req.params.organizationId,
        req.user.id,
        targetUsername || email
      );
      return res.status(200).json({ success: true, message: "Invitation sent", invitation });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async acceptInvitation(req, res) {
    try {
      await organizationService.acceptInvitation(req.params.invitationId, req.user.id);
      return res.status(200).json({ success: true, message: "Invitation accepted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async rejectInvitation(req, res) {
    try {
      await organizationService.rejectInvitation(req.params.invitationId, req.user.id);
      return res.status(200).json({ success: true, message: "Invitation rejected" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async removeMember(req, res) {
    try {
      await organizationService.removeMember(req.params.organizationId, req.params.userId);
      return res.status(200).json({ success: true, message: "Member removed" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateMemberRole(req, res) {
    try {
      const { role } = req.body;
      await organizationService.updateMemberRole(req.params.organizationId, req.params.userId, role);
      return res.status(200).json({ success: true, message: "Role updated" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async assignRepository(req, res) {
    try {
      await organizationService.assignRepository(req.params.organizationId, req.params.repositoryId);
      return res.status(200).json({ success: true, message: "Repository assigned" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationRepositories(req, res) {
    try {
      const repos = await organizationService.getOrganizationRepositories(req.params.organizationId);
      return res.status(200).json({ success: true, repositories: repos });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationMembers(req, res) {
    try {
      const members = await organizationService.getOrganizationMembers(req.params.organizationId);
      return res.status(200).json({ success: true, members });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPendingInvitations(req, res) {
    try {
      const invitations = await organizationService.getPendingInvitations(req.user.id);
      return res.status(200).json({ success: true, invitations });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationActivity(req, res) {
    try {
      const activities = await organizationService.getOrganizationActivity(req.params.organizationId);
      return res.status(200).json({ success: true, activities });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationTeams(req, res) {
    try {
      const teams = await organizationService.getOrganizationTeams(req.params.organizationId);
      return res.status(200).json({ success: true, teams });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new OrganizationController();
