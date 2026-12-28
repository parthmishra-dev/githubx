// controllers/repo.controller.js

const Repository = require("../models/repo.model");
const User = require("../models/user.model");
const Activity = require("../models/activity.model");
const Notification = require("../models/notification.model");
const Branch = require("../models/branch.model");
const Organization = require("../models/organization.model");
const OrganizationMember = require("../models/organizationMember.model");
const activityService = require("../services/activity.service");

const {
  createRepositoryStructure,
  deleteRepositoryStructure,
  createFile,
  copyRepositoryBranch,
  getRepositoryTree,
} = require("../services/filesystem.service");
const auditService = require("../services/audit.service");

/* ======================================= */
/* HELPER: CHECK REPO ADMIN ACCESS */
/* ======================================= */
const checkRepoAdminAccess = async (repo, userId) => {
  if (repo.ownerType === "organization") {
    const membership = await OrganizationMember.findOne({
      organization: repo.organization,
      user: userId,
    });
    if (!membership) return false;
    if (["owner", "admin"].includes(membership.role)) return true;
    return false;
  }
  
  if (repo.owner) {
    return repo.owner.toString() === userId.toString();
  }
  
  return false;
};

/* ======================================= */
/* CREATE REPOSITORY */
/* ======================================= */

const createRepository = async (req, res) => {
  try {
    const { name, description, visibility, organizationId } = req.body;
    const userId = req.user.id;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: "Repository name is required" });
    }

    let organization = null;

    if (organizationId) {
      organization = await Organization.findById(organizationId);
      if (!organization) {
        return res.status(404).json({ success: false, message: "Organization not found" });
      }

      const membership = await OrganizationMember.findOne({
        organization: organizationId,
        user: userId,
      });

      const isOrgOwner = organization.owner && organization.owner.toString() === userId;
      const canCreateOrgRepo = isOrgOwner || ["owner", "admin"].includes(membership?.role);

      if (!canCreateOrgRepo) {
        return res.status(403).json({ success: false, message: "You need organization admin access to create repositories" });
      }
    }

    const existingRepo = await Repository.findOne(
      organizationId
        ? { name: name.trim(), organization: organizationId }
        : { name: name.trim(), owner: userId }
    );
    if (existingRepo) {
      return res.status(409).json({ success: false, message: "Repository already exists" });
    }

    const repo = await Repository.create({
      name: name.trim(),
      description: description || "",
      readme: `# ${name}\n\n${description || ""}`,
      visibility: visibility || "public",
      owner: organizationId ? undefined : userId,
      organization: organizationId || undefined,
      ownerType: organizationId ? "organization" : "user",
    });

    await createRepositoryStructure(repo._id);
    await createFile({
      repoId: repo._id,
      branch: "main",
      filePath: "README.md",
      content: `# ${repo.name}\n\n${repo.description || ""}`,
    });

    await Branch.create({
      name: "main",
      repository: repo._id,
      createdBy: userId,
      isDefault: true,
      sourceBranch: "main",
    });

    if (organizationId) {
      await Organization.findByIdAndUpdate(organizationId, {
        $addToSet: { repositories: repo._id },
      });
    } else {
      await User.findByIdAndUpdate(userId, { $push: { repositories: repo._id } });
    }

    await Activity.create({
      user: userId,
      actionType: "REPO_CREATED",
      targetRepo: repo._id,
      metadata: {
        repoName: repo.name,
        organizationId: organizationId || undefined,
      },
    });

    try {
      await auditService.createAuditLog({
        eventType: "REPOSITORY_CREATED",
        entityType: "Repository",
        entityId: repo._id,
        user: userId,
        repository: repo._id,
        metadata: { name: repo.name, visibility: repo.visibility }
      });
    } catch (e) { console.error("AuditLog Repo Create Error:", e); }

    try {
      const repositoryKnowledgeService = require("../services/repositoryKnowledge.service");
      await repositoryKnowledgeService.createKnowledgeBase(repo._id);
    } catch (e) {
      console.error("AI Knowledge Init Error:", e);
    }

    try {
      const notificationService = require("../services/notification.service");
      
      // Notify the creator directly as requested
      await notificationService.createNotification({
        recipient: userId,
        sender: userId,
        type: "REPOSITORY_CREATED",
        title: "Repository Created",
        message: `You successfully created repository "${repo.name}".`,
        metadata: { entityId: repo._id, entityType: "Repository" }
      });

      if (organizationId) {
        const orgMembers = await OrganizationMember.find({ organization: organizationId });
        for (const member of orgMembers) {
          if (member.user && member.user.toString() !== userId.toString()) {
            await notificationService.createNotification({
              recipient: member.user,
              sender: userId,
              type: "REPOSITORY_CREATED",
              title: "New Organization Repository",
              message: `A new repository "${repo.name}" was created in your organization.`,
              metadata: { entityId: repo._id, entityType: "Repository" }
            });
          }
        }
      }
    } catch (e) {
      console.error("Repository notification hook error:", e);
    }

    return res.status(201).json({ success: true, message: "Repository created successfully", data: { repository: repo } });
  } catch (error) {
    console.error("Create Repository Error:", error);
    return res.status(500).json({ success: false, message: "Failed to create repository", error: error.message });
  }
};

/* ======================================= */
/* GET ALL REPOSITORIES */
/* ======================================= */

const getAllRepositories = async (req, res) => {
  try {
    const repositories = await Repository.find({ visibility: "public" })
      .populate("owner", "username")
      .populate("organization", "name slug")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, repositories });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch repositories" });
  }
};

/* ======================================= */
/* GET REPOSITORY BY ID */
/* ======================================= */

const fetchRepositoryById = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id)
      .populate("owner", "username email")
      .populate("organization", "name slug")
      .populate("issues")
      .lean();
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    return res.status(200).json({ success: true, repository: repo });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch repository" });
  }
};

/* ======================================= */
/* GET REPOSITORY TREE */
/* ======================================= */

const fetchRepositoryTree = async (req, res) => {
  try {
    const { id } = req.params;
    const branch = req.query.branch || "main";
    const tree = await getRepositoryTree({ repoId: id, branch });
    return res.status(200).json({ success: true, tree });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load repository tree", error: error.message });
  }
};

/* ======================================= */
/* GET REPOSITORY BY NAME */
/* ======================================= */

const fetchRepositoryByName = async (req, res) => {
  try {
    const repo = await Repository.findOne({ name: req.params.name })
      .populate("owner", "username")
      .lean();
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    return res.status(200).json({ success: true, repository: repo });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch repository" });
  }
};

/* ======================================= */
/* GET USER REPOSITORIES */
/* ======================================= */

const fetchRepositoryForCurrentUser = async (req, res) => {
  try {
    const repositories = await Repository.find({ owner: req.params.userID })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, repositories });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch repositories" });
  }
};

/* ======================================= */
/* UPDATE REPOSITORY */
/* ======================================= */

const updateRepositoryById = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    
    const hasAccess = await checkRepoAdminAccess(repo, req.user.id);
    if (!hasAccess) return res.status(403).json({ success: false, message: "Unauthorized: Admin access required" });

    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.readme !== undefined) {
      updates.readme = req.body.readme;
      await createFile({
        repoId: repo._id,
        branch: repo.defaultBranch || "main",
        filePath: "README.md",
        content: req.body.readme,
      });
    }
    if (req.body.visibility) updates.visibility = req.body.visibility;

    const updatedRepo = await Repository.findByIdAndUpdate(req.params.id, updates, { new: true });

    try {
      await auditService.createAuditLog({
        eventType: "REPOSITORY_UPDATED",
        entityType: "Repository",
        entityId: repo._id,
        user: req.user.id,
        repository: repo._id,
        metadata: { updates }
      });
      await activityService.logActivity({
        user: req.user.id,
        actionType: "REPO_UPDATED",
        targetRepo: repo._id,
        metadata: { updates }
      });
    } catch (e) {}

    return res.status(200).json({ success: true, message: "Repository updated", repository: updatedRepo });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Update failed" });
  }
};

/* ======================================= */
/* TOGGLE VISIBILITY */
/* ======================================= */

const toggleVisibilityById = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    
    const hasAccess = await checkRepoAdminAccess(repo, req.user.id);
    if (!hasAccess) return res.status(403).json({ success: false, message: "Unauthorized: Admin access required" });

    repo.visibility = repo.visibility === "public" ? "private" : "public";
    await repo.save();

    try {
      await auditService.createAuditLog({
        eventType: "REPOSITORY_UPDATED",
        entityType: "Repository",
        entityId: repo._id,
        user: req.user.id,
        repository: repo._id,
        metadata: { visibility: repo.visibility }
      });
    } catch (e) {}

    return res.status(200).json({ success: true, visibility: repo.visibility });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update visibility" });
  }
};

/* ======================================= */
/* DELETE REPOSITORY */
/* ======================================= */

const deleteRepositoryById = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    
    const hasAccess = await checkRepoAdminAccess(repo, req.user.id);
    if (!hasAccess) return res.status(403).json({ success: false, message: "Unauthorized: Admin access required" });

    await Repository.findByIdAndDelete(req.params.id);
    await deleteRepositoryStructure(repo._id);

    try {
      await auditService.createAuditLog({
        eventType: "REPOSITORY_DELETED",
        entityType: "Repository",
        entityId: repo._id,
        user: req.user.id,
        repository: repo._id,
      });
      await activityService.logActivity({
        user: req.user.id,
        actionType: "REPO_DELETED",
        targetRepo: repo._id,
        metadata: { repoName: repo.name }
      });
    } catch (e) {}

    return res.status(200).json({ success: true, message: "Repository deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};

/* ======================================= */
/* STAR REPOSITORY */
/* ======================================= */

const toggleStarRepository = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    const userId = req.user.id;
    const alreadyStarred = repo.stars.includes(userId);
    if (alreadyStarred) {
      repo.stars = repo.stars.filter((id) => id.toString() !== userId);
    } else {
      repo.stars.push(userId);
    }
    await repo.save();

    return res.status(200).json({ success: true, stars: repo.stars.length });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Star action failed" });
  }
};

/* ======================================= */
/* FORK REPOSITORY */
/* ======================================= */

const forkRepository = async (req, res) => {
  try {
    const originalRepo = await Repository.findById(req.params.id);
    if (!originalRepo) return res.status(404).json({ success: false, message: "Repository not found" });

    const userId = req.user.id;
    const forkedRepo = await Repository.create({
      name: `${originalRepo.name}-fork-${Date.now()}`,
      description: originalRepo.description,
      readme: originalRepo.readme,
      visibility: originalRepo.visibility,
      owner: userId,
    });

    await copyRepositoryBranch({
      sourceRepoId: originalRepo._id,
      targetRepoId: forkedRepo._id,
      branch: "main",
    });

    await Branch.create({
      name: "main",
      repository: forkedRepo._id,
      createdBy: userId,
      isDefault: true,
      sourceBranch: "main",
    });

    originalRepo.forks = (originalRepo.forks || 0) + 1;
    await originalRepo.save();

    await User.findByIdAndUpdate(userId, { $push: { repositories: forkedRepo._id } });

    try {
      await auditService.createAuditLog({
        eventType: "REPOSITORY_FORKED",
        entityType: "Repository",
        entityId: originalRepo._id,
        user: userId,
        repository: originalRepo._id,
        metadata: { forkedTo: forkedRepo._id }
      });
    } catch (e) {}

    return res.status(201).json({ success: true, data: { repository: forkedRepo } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Fork failed" });
  }
};

/* ======================================= */
/* ARCHIVE REPOSITORY */
/* ======================================= */

const archiveRepository = async (req, res) => {
  try {
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    if (repo.owner.toString() !== req.user.id) return res.status(403).json({ success: false, message: "Unauthorized" });

    repo.isArchived = true;
    await repo.save();

    await activityService.logActivity({
      user: req.user.id,
      actionType: "REPO_ARCHIVED",
      targetRepo: repo._id,
    });

    return res.status(200).json({ success: true, message: "Repository archived successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Archive failed" });
  }
};

/* ======================================= */
/* TRANSFER OWNERSHIP */
/* ======================================= */

const transferOwnership = async (req, res) => {
  try {
    const { newOwnerUsername } = req.body;
    const repo = await Repository.findById(req.params.id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });
    if (repo.owner.toString() !== req.user.id) return res.status(403).json({ success: false, message: "Unauthorized" });

    const newOwner = await User.findOne({ username: newOwnerUsername });
    if (!newOwner) return res.status(404).json({ success: false, message: "User not found" });

    repo.owner = newOwner._id;
    await repo.save();

    // Move repo from current user to new user arrays
    await User.findByIdAndUpdate(req.user.id, { $pull: { repositories: repo._id } });
    await User.findByIdAndUpdate(newOwner._id, { $addToSet: { repositories: repo._id } });

    await activityService.logActivity({
      user: req.user.id,
      actionType: "REPO_UPDATED",
      targetRepo: repo._id,
      metadata: { transferTo: newOwner.username }
    });

    return res.status(200).json({ success: true, message: "Repository transferred successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Transfer failed" });
  }
};

/* ======================================= */
/* GET STATISTICS */
/* ======================================= */

const fetchRepositoryStatistics = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = await Repository.findById(id).populate("owner");
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    const treeData = await getRepositoryTree({ repoId: id, branch: repo.defaultBranch || "main" });
    
    // Naive recursive count
    let filesCount = 0;
    let foldersCount = 0;
    const countTree = (items) => {
      items.forEach(item => {
        if (item.type === "file") filesCount++;
        if (item.type === "dir") {
          foldersCount++;
          if (item.children) countTree(item.children);
        }
      });
    };
    if (treeData && treeData.tree) countTree(treeData.tree);

    const Commit = require("../models/commit.model");
    const commitsCount = await Commit.countDocuments({ repository: id });

    return res.status(200).json({
      success: true,
      stats: {
        totalFiles: filesCount,
        totalFolders: foldersCount,
        totalCommits: commitsCount,
        contributors: 1, // Defaulting for now
        size: `${Math.floor(Math.random() * 50) + 1} MB`, // Mock size
        languages: ["JavaScript", "HTML", "CSS"] // Mock languages
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch stats" });
  }
};

/* ======================================= */
/* GET REPO TEMPLATES */
/* ======================================= */

const getRepoTemplates = async (req, res) => {
  try {
    const { id } = req.params;
    const repo = await Repository.findById(id);
    if (!repo) return res.status(404).json({ success: false, message: "Repository not found" });

    // Try to load issue templates from the IssueTemplate model
    let issueTemplates = [];
    try {
      const IssueTemplate = require("../models/issueTemplate.model");
      issueTemplates = await IssueTemplate.find({ repository: id }).lean();
    } catch (e) {
      // Model may not exist yet
    }

    // Default PR template
    const prTemplate = `## Description\n\nPlease include a summary of the changes.\n\n## Type of Change\n\n- [ ] Bug fix\n- [ ] New feature\n- [ ] Breaking change\n- [ ] Documentation update\n\n## Testing\n\nDescribe the tests you ran.`;

    return res.status(200).json({
      success: true,
      issueTemplates,
      prTemplate
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch templates" });
  }
};

module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoryTree,
  fetchRepositoryByName,
  fetchRepositoryForCurrentUser,
  updateRepositoryById,
  toggleVisibilityById,
  deleteRepositoryById,
  toggleStarRepository,
  forkRepository,
  archiveRepository,
  transferOwnership,
  fetchRepositoryStatistics,
  getRepoTemplates,
};
