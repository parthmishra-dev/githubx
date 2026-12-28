const {
  createFile,
  createFolder,
  readFile,
  updateFile,
  deleteFile,
} = require("../services/filesystem.service");
const rbacService = require("../services/rbac.service");

/* ========================================= */
/* CREATE FILE */
/* ========================================= */

const createRepositoryFile = async (
  req,
  res
) => {
  try {
    const {
      repoId,
      branch,
      filePath,
      content,
    } = req.body;

    await rbacService.validateRepositoryAccess(repoId, req.user.id, "write");

    await createFile({
      repoId,
      branch,
      filePath,
      content,
    });

    return res.status(201).json({
      success: true,
      message: "File created successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ========================================= */
/* CREATE FOLDER */
/* ========================================= */

const createRepositoryFolder =
  async (req, res) => {
    try {
      const {
        repoId,
        branch,
        folderPath,
      } = req.body;

      await rbacService.validateRepositoryAccess(repoId, req.user.id, "write");

      await createFolder({
        repoId,
        branch,
        folderPath,
      });

      return res.status(201).json({
        success: true,
        message: "Folder created successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

/* ========================================= */
/* READ FILE */
/* ========================================= */

const getRepositoryFile = async (
  req,
  res
) => {
  try {
    const {
      repoId,
      branch,
    } = req.params;

    const filePath =
      req.query.path;

    const content =
      await readFile({
        repoId,
        branch,
        filePath,
      });

    return res.status(200).json({
      success: true,
      content,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* ========================================= */
/* UPDATE FILE */
/* ========================================= */

const updateRepositoryFile =
  async (req, res) => {
    try {
      const {
        repoId,
        branch,
        filePath,
        content,
      } = req.body;

      await rbacService.validateRepositoryAccess(repoId, req.user.id, "write");

      await updateFile({
        repoId,
        branch,
        filePath,
        content,
      });

      return res.status(200).json({
        success: true,
        message: "File updated",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

/* ========================================= */
/* DELETE FILE */
/* ========================================= */

const deleteRepositoryFile =
  async (req, res) => {
    try {
      const {
        repoId,
        branch,
      } = req.params;

      const filePath =
        req.query.path;

      await rbacService.validateRepositoryAccess(repoId, req.user.id, "write");

      await deleteFile({
        repoId,
        branch,
        filePath,
      });

      return res.status(200).json({
        success: true,
        message: "File deleted",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

module.exports = {
  createRepositoryFile,
  createRepositoryFolder,
  getRepositoryFile,
  updateRepositoryFile,
  deleteRepositoryFile,
};
