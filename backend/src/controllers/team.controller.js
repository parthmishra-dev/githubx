const teamService = require("../services/team.service");

class TeamController {
  async createTeam(req, res) {
    try {
      const team = await teamService.createTeam(req.body, req.user.id);
      return res.status(201).json({ success: true, team });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTeamById(req, res) {
    try {
      const team = await teamService.getTeamById(req.params.teamId);
      if (!team) return res.status(404).json({ success: false, message: "Team not found" });
      return res.status(200).json({ success: true, team });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAllTeams(req, res) {
    try {
      const teams = await teamService.getAllTeams(req.user.id);
      return res.status(200).json({ success: true, teams });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateTeam(req, res) {
    try {
      const team = await teamService.updateTeam(req.params.teamId, req.body);
      return res.status(200).json({ success: true, message: "Team updated", team });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteTeam(req, res) {
    try {
      await teamService.deleteTeam(req.params.teamId);
      return res.status(200).json({ success: true, message: "Team deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async addMember(req, res) {
    try {
      const { targetUsername, email } = req.body;
      const team = await teamService.addMember(req.params.teamId, targetUsername || email);
      return res.status(200).json({ success: true, message: "Member added", team });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async removeMember(req, res) {
    try {
      await teamService.removeMember(req.params.teamId, req.params.userId);
      return res.status(200).json({ success: true, message: "Member removed" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateMemberRole(req, res) {
    try {
      const { role } = req.body;
      await teamService.updateMemberRole(req.params.teamId, req.params.userId, role);
      return res.status(200).json({ success: true, message: "Role updated" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async assignRepository(req, res) {
    try {
      const result = await teamService.assignRepository(
        req.params.teamId,
        req.params.repositoryId,
        req.body.permission || "read",
        req.user.id
      );
      return res.status(200).json({ success: true, message: "Repository assigned", ...result });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async removeRepository(req, res) {
    try {
      await teamService.removeRepository(req.params.teamId, req.params.repositoryId);
      return res.status(200).json({ success: true, message: "Repository removed" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createSubTeam(req, res) {
    try {
      const subTeam = await teamService.createSubTeam(req.params.teamId, req.body, req.user.id);
      return res.status(201).json({ success: true, subTeam });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTeamRepositories(req, res) {
    try {
      const repos = await teamService.getTeamRepositories(req.params.teamId);
      return res.status(200).json({ success: true, repositories: repos });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTeamMembers(req, res) {
    try {
      const members = await teamService.getTeamMembers(req.params.teamId);
      return res.status(200).json({ success: true, members });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new TeamController();
