const projectService = require("../services/project.service");

class ProjectController {
  async createProject(req, res) {
    try {
      const project = await projectService.createProject(req.body, req.user.id);
      return res.status(201).json({ success: true, project });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAllProjects(req, res) {
    console.log("HIT getAllProjects");
    try {
      const projects = await projectService.getAllProjects(req.user.id);
      return res.status(200).json({ success: true, projects });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getProjectById(req, res) {
    try {
      const project = await projectService.getProjectById(req.params.projectId);
      if (!project) return res.status(404).json({ success: false, message: "Project not found" });
      return res.status(200).json({ success: true, project });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateProject(req, res) {
    try {
      const project = await projectService.updateProject(req.params.projectId, req.body);
      return res.status(200).json({ success: true, message: "Project updated", project });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteProject(req, res) {
    try {
      await projectService.deleteProject(req.params.projectId);
      return res.status(200).json({ success: true, message: "Project deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getRepositoryProjects(req, res) {
    try {
      const projects = await projectService.getRepositoryProjects(req.params.repositoryId);
      return res.status(200).json({ success: true, projects });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationProjects(req, res) {
    try {
      const projects = await projectService.getOrganizationProjects(req.params.organizationId);
      return res.status(200).json({ success: true, projects });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createTask(req, res) {
    try {
      const task = await projectService.createTask(
        { ...req.body, projectId: req.params.projectId },
        req.user.id
      );
      return res.status(201).json({ success: true, task });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async moveTask(req, res) {
    try {
      const { status } = req.body;
      const task = await projectService.moveTask(req.params.taskId, status);
      return res.status(200).json({ success: true, message: "Task moved", task });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async assignTask(req, res) {
    try {
      const task = await projectService.assignTask(req.params.taskId, req.params.userId);
      return res.status(200).json({ success: true, message: "Task assigned", task });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createSprint(req, res) {
    try {
      const sprint = await projectService.createSprint(
        { ...req.body, projectId: req.params.projectId },
        req.user.id
      );
      return res.status(201).json({ success: true, sprint });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async startSprint(req, res) {
    try {
      const sprint = await projectService.startSprint(req.params.sprintId);
      return res.status(200).json({ success: true, message: "Sprint started", sprint });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async completeSprint(req, res) {
    try {
      const sprint = await projectService.completeSprint(req.params.sprintId);
      return res.status(200).json({ success: true, message: "Sprint completed", sprint });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createMilestone(req, res) {
    try {
      const milestone = await projectService.createMilestone({
        ...req.body,
        projectId: req.params.projectId
      });
      return res.status(201).json({ success: true, milestone });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async addComment(req, res) {
    try {
      const { message } = req.body;
      const task = await projectService.addComment(req.params.taskId, message, req.user.id);
      return res.status(201).json({ success: true, message: "Comment added", task });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getProjectAnalytics(req, res) {
    try {
      const analytics = await projectService.getProjectAnalytics(req.params.projectId);
      return res.status(200).json({ success: true, analytics });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getProjectBoard(req, res) {
    try {
      const result = await projectService.getProjectBoard(req.params.projectId);
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createColumn(req, res) {
    try {
      const column = await projectService.createColumn({
        projectId: req.params.projectId,
        name: req.body.name
      });
      return res.status(201).json({ success: true, column });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createCard(req, res) {
    try {
      const card = await projectService.createCard({
        projectId: req.params.projectId,
        columnId: req.params.columnId,
        title: req.body.title,
        description: req.body.description,
        creatorId: req.user.id,
        assignees: req.body.assignees || [],
        labels: req.body.labels || [],
        issueId: req.body.issueId,
        repositoryId: req.body.repositoryId,
      });
      return res.status(201).json({ success: true, card });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async moveCard(req, res) {
    try {
      const card = await projectService.moveCard({
        cardId: req.params.cardId,
        columnId: req.body.columnId,
        order: req.body.order
      });
      return res.status(200).json({ success: true, message: "Card moved", card });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async addCardComment(req, res) {
    try {
      const card = await projectService.addCardComment(
        req.params.cardId,
        req.body.text,
        req.user.id
      );
      return res.status(201).json({ success: true, message: "Comment added", card });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
  async updateColumn(req, res) {
    try {
      const column = await projectService.updateColumn({
        columnId: req.params.columnId,
        name: req.body.name
      });
      return res.status(200).json({ success: true, column });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteColumn(req, res) {
    try {
      await projectService.deleteColumn(req.params.columnId);
      return res.status(200).json({ success: true, message: "Column deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateCard(req, res) {
    try {
      const card = await projectService.updateCard({
        cardId: req.params.cardId,
        ...req.body
      });
      return res.status(200).json({ success: true, card });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteCard(req, res) {
    try {
      await projectService.deleteCard(req.params.cardId);
      return res.status(200).json({ success: true, message: "Card deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ProjectController();
