const Project = require("../models/project.model");
const Task = require("../models/task.model");
const Sprint = require("../models/sprint.model");
const Milestone = require("../models/milestone.model");
const Organization = require("../models/organization.model");
const ProjectColumn = require("../models/projectColumn.model");
const ProjectCard = require("../models/projectCard.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");
const Activity = require("../models/activity.model");

class ProjectService {
  async createProject({ name, description, organizationId, visibility }, ownerId) {
    if (organizationId) {
      const org = await Organization.findById(organizationId);
      if (!org) throw new Error("Organization not found");
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.random().toString(36).substr(2, 5);

    const project = await Project.create({
      name,
      slug,
      description,
      organization: organizationId || undefined,
      owner: ownerId,
      visibility,
    });

    realtimeService.io?.emit("project:created", project);

    await Activity.create({
      user: ownerId,
      actionType: "PROJECT_CREATED",
      metadata: {
        projectId: project._id,
        projectName: project.name,
        organizationId: organizationId || undefined,
      },
    });

    return project;
  }

  async getAllProjects(userId) {
    // Fetch projects where the user is the owner, or a member of an organization the project belongs to
    // For simplicity, just fetch projects owned by the user
    return await Project.find({ owner: userId }).sort({ createdAt: -1 });
  }

  async getProjectById(projectId) {
    return await Project.findById(projectId)
      .populate("owner", "username email")
      .populate("teams", "name")
      .populate("repositories", "name");
  }

  async updateProject(projectId, updates) {
    const allowed = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.description !== undefined) allowed.description = updates.description;
    if (updates.visibility !== undefined) allowed.visibility = updates.visibility;
    if (updates.repositories !== undefined) allowed.repositories = updates.repositories;
    if (updates.teams !== undefined) allowed.teams = updates.teams;

    const project = await Project.findByIdAndUpdate(projectId, allowed, { new: true });
    if (!project) throw new Error("Project not found");

    realtimeService.io?.to(`project:${projectId}`).emit("project:updated", project);
    return project;
  }

  async deleteProject(projectId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    await Promise.all([
      ProjectCard.deleteMany({ project: projectId }),
      ProjectColumn.deleteMany({ project: projectId }),
      Task.deleteMany({ project: projectId }),
      Sprint.deleteMany({ project: projectId }),
      Milestone.deleteMany({ project: projectId }),
    ]);

    await Project.findByIdAndDelete(projectId);
    realtimeService.io?.emit("project:deleted", { projectId });

    return true;
  }

  async getRepositoryProjects(repositoryId) {
    return await Project.find({ repositories: repositoryId })
      .populate("owner", "username email")
      .sort({ createdAt: -1 });
  }

  async getOrganizationProjects(organizationId) {
    return await Project.find({ organization: organizationId })
      .populate("owner", "username email")
      .sort({ createdAt: -1 });
  }

  async createTask({ title, description, projectId, assignee, priority }, reporterId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignee,
      reporter: reporterId,
      priority,
      status: "backlog" // default
    });

    realtimeService.io?.to(`project:${projectId}`).emit("task:created", task);

    return task;
  }

  async moveTask(taskId, newStatus) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error("Task not found");

    task.status = newStatus;
    await task.save();

    realtimeService.io?.to(`project:${task.project}`).emit("task:moved", { taskId, newStatus });

    return task;
  }

  async assignTask(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error("Task not found");

    task.assignee = userId;
    await task.save();

    realtimeService.io?.to(`project:${task.project}`).emit("task:assigned", { taskId, assignee: userId });

    return task;
  }

  async createSprint({ name, projectId, startDate, endDate, goal }, creatorId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const sprint = await Sprint.create({
      name,
      project: projectId,
      startDate,
      endDate,
      goal,
      createdBy: creatorId
    });

    return sprint;
  }

  async startSprint(sprintId) {
    const sprint = await Sprint.findById(sprintId);
    if (!sprint) throw new Error("Sprint not found");

    sprint.status = "active";
    await sprint.save();

    realtimeService.io?.to(`project:${sprint.project}`).emit("sprint:started", { sprintId });

    return sprint;
  }

  async completeSprint(sprintId) {
    const sprint = await Sprint.findById(sprintId);
    if (!sprint) throw new Error("Sprint not found");

    sprint.status = "completed";
    await sprint.save();

    realtimeService.io?.to(`project:${sprint.project}`).emit("sprint:completed", { sprintId });

    return sprint;
  }

  async createMilestone({ title, description, projectId, dueDate }) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const milestone = await Milestone.create({
      title,
      description,
      project: projectId,
      dueDate,
    });

    project.milestones.push(milestone._id);
    await project.save();

    return milestone;
  }

  async addComment(taskId, message, userId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error("Task not found");

    task.comments.push({ user: userId, message });
    await task.save();

    realtimeService.io?.to(`project:${task.project}`).emit("task:updated", { taskId });

    return task;
  }

  async getProjectTasks(projectId) {
    return await Task.find({ project: projectId }).populate("assignee", "username").populate("reporter", "username");
  }

  async getProjectAnalytics(projectId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const totalTasks = await Task.countDocuments({ project: projectId });
    const completedTasks = await Task.countDocuments({ project: projectId, status: "done" });
    const activeSprints = await Sprint.countDocuments({ project: projectId, status: "active" });

    return {
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
      activeSprints
    };
  }

  async getProjectBoard(projectId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const columnsData = await ProjectColumn.find({ project: projectId }).sort({ order: 1 }).lean();
    
    for (let col of columnsData) {
      col.cards = await ProjectCard.find({ column: col._id })
        .populate("assignees", "username email")
        .populate("creator", "username email")
        .populate("issue", "title status")
        .populate("comments.author", "username email")
        .populate("activity.actor", "username email")
        .sort({ order: 1 })
        .lean();
    }

    return { project, columns: columnsData };
  }

  async createColumn({ projectId, name }) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error("Project not found");

    const existingColumnsCount = await ProjectColumn.countDocuments({ project: projectId });
    
    const column = await ProjectColumn.create({
      project: projectId,
      name,
      order: existingColumnsCount
    });

    realtimeService.io?.to(`project:${projectId}`).emit("board:column_created", column);

    return column;
  }

  async createCard({
    projectId,
    columnId,
    title,
    description,
    creatorId,
    assignees = [],
    labels = [],
    issueId,
    repositoryId,
  }) {
    const column = await ProjectColumn.findOne({ _id: columnId, project: projectId });
    if (!column) throw new Error("Column not found in project");

    const existingCardsCount = await ProjectCard.countDocuments({ column: columnId });

    const card = await ProjectCard.create({
      title,
      description,
      project: projectId,
      column: columnId,
      creator: creatorId,
      order: existingCardsCount,
      assignees,
      labels,
      issue: issueId || undefined,
      repository: repositoryId || undefined,
      activity: [
        {
          actor: creatorId,
          action: "created card",
          metadata: { column: column.name },
        },
      ],
    });

    await Activity.create({
      user: creatorId,
      actionType: "PROJECT_CARD_CREATED",
      metadata: {
        projectId,
        cardId: card._id,
        cardTitle: card.title,
      },
    });

    realtimeService.io?.to(`project:${projectId}`).emit("board:card_created", card);

    return card;
  }

  async moveCard({ cardId, columnId, order }) {
    const card = await ProjectCard.findById(cardId);
    if (!card) throw new Error("Card not found");

    const column = await ProjectColumn.findById(columnId);
    if (!column) throw new Error("Column not found");

    card.column = columnId;
    card.order = order;
    card.activity.push({
      actor: null,
      action: `moved to ${column.name}`,
      metadata: { columnId },
    });
    await card.save();

    // If moved to a column named "Done" or "Completed", update associated issue to "closed"
    const colName = column.name ? column.name.toLowerCase() : "";
    if (card.issue && (colName === "done" || colName === "completed" || colName === "closed")) {
      const Issue = require("../models/issue.model");
      await Issue.findByIdAndUpdate(card.issue, { status: "closed" });
    } else if (card.issue && (colName === "todo" || colName === "in progress" || colName === "review")) {
      const Issue = require("../models/issue.model");
      await Issue.findByIdAndUpdate(card.issue, { status: "open" });
    }

    realtimeService.io?.to(`project:${card.project}`).emit("board:card_moved", { cardId, columnId, order });

    return card;
  }

  async addCardComment(cardId, text, userId) {
    const card = await ProjectCard.findById(cardId);
    if (!card) throw new Error("Card not found");

    card.comments.push({ author: userId, text });
    card.activity.push({
      actor: userId,
      action: "commented",
      metadata: { text },
    });

    await card.save();
    return card;
  }
  async updateColumn({ columnId, name }) {
    const column = await ProjectColumn.findById(columnId);
    if (!column) throw new Error("Column not found");

    column.name = name;
    await column.save();

    realtimeService.io?.to(`project:${column.project}`).emit("board:column_updated", column);
    return column;
  }

  async deleteColumn(columnId) {
    const column = await ProjectColumn.findById(columnId);
    if (!column) throw new Error("Column not found");

    // Also delete all cards in this column
    await ProjectCard.deleteMany({ column: columnId });
    await ProjectColumn.findByIdAndDelete(columnId);

    realtimeService.io?.to(`project:${column.project}`).emit("board:column_deleted", { columnId });
    return true;
  }

  async updateCard({ cardId, title, description, assignees, labels }) {
    const card = await ProjectCard.findById(cardId);
    if (!card) throw new Error("Card not found");

    if (title !== undefined) card.title = title;
    if (description !== undefined) card.description = description;
    if (assignees !== undefined) card.assignees = assignees;
    if (labels !== undefined) card.labels = labels;

    await card.save();

    realtimeService.io?.to(`project:${card.project}`).emit("board:card_updated", card);
    return card;
  }

  async deleteCard(cardId) {
    const card = await ProjectCard.findById(cardId);
    if (!card) throw new Error("Card not found");

    await ProjectCard.findByIdAndDelete(cardId);

    realtimeService.io?.to(`project:${card.project}`).emit("board:card_deleted", { cardId, columnId: card.column });
    return true;
  }
}

module.exports = new ProjectService();
