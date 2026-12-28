const fs = require("fs-extra");
const path = require("path");
const realtimeService = require("./realtime.service");

const REPOSITORIES_ROOT = path.join(
  __dirname,
  "../../repositories"
);

/* ========================================= */
/* ENSURE ROOT DIRECTORY EXISTS */
/* ========================================= */

const ensureRepositoriesRoot = async () => {
  await fs.ensureDir(REPOSITORIES_ROOT);
};

/* ========================================= */
/* GET REPOSITORY PATH */
/* ========================================= */

const getRepositoryPath = (repoId) => {
  return path.join(
    REPOSITORIES_ROOT,
    String(repoId)
  );
};

/* ========================================= */
/* GET BRANCH PATH */
/* ========================================= */

const getBranchPath = (
  repoId,
  branchName = "main"
) => {
  return path.join(
    REPOSITORIES_ROOT,
    String(repoId),
    String(branchName)
  );
};

/* ========================================= */
/* SAFE FILE PATH RESOLUTION */
/* ========================================= */

const resolveRepositoryFilePath = ({
  repoId,
  branch = "main",
  filePath,
}) => {
  if (!filePath || typeof filePath !== "string") {
    throw new Error("File path is required");
  }

  const branchPath = getBranchPath(repoId, branch);

  const fullPath = path.resolve(
    branchPath,
    filePath
  );

  const branchRoot = path.resolve(branchPath);

  if (
    fullPath !== branchRoot &&
    !fullPath.startsWith(branchRoot + path.sep)
  ) {
    throw new Error("Invalid file path");
  }

  return {
    branchPath,
    fullPath,
  };
};

/* ========================================= */
/* CREATE REPOSITORY STRUCTURE */
/* ========================================= */

const createRepositoryStructure = async (
  repoId
) => {
  await ensureRepositoriesRoot();

  const repoPath =
    getRepositoryPath(repoId);

  const mainBranchPath =
    getBranchPath(repoId, "main");

  await fs.ensureDir(repoPath);

  await fs.ensureDir(mainBranchPath);

  return {
    repoPath,
    mainBranchPath,
  };
};

/* ========================================= */
/* DELETE REPOSITORY STRUCTURE */
/* ========================================= */

const deleteRepositoryStructure = async (
  repoId
) => {
  const repoPath =
    getRepositoryPath(repoId);

  await fs.remove(repoPath);

  return repoPath;
};

/* ========================================= */
/* CREATE FOLDER */
/* ========================================= */

const createFolder = async ({
  repoId,
  branch = "main",
  folderPath,
}) => {
  const { branchPath, fullPath } =
    resolveRepositoryFilePath({
      repoId,
      branch,
      filePath: folderPath,
    });

  await fs.ensureDir(branchPath);

  await fs.ensureDir(fullPath);

  return fullPath;
};

/* ========================================= */
/* CREATE FILE */
/* ========================================= */

const createFile = async ({
  repoId,
  branch = "main",
  filePath,
  content = "",
}) => {
  const { branchPath, fullPath } =
    resolveRepositoryFilePath({
      repoId,
      branch,
      filePath,
    });

  await fs.ensureDir(branchPath);

  await fs.ensureDir(
    path.dirname(fullPath)
  );

  await fs.writeFile(
    fullPath,
    content,
    "utf-8"
  );

  realtimeService.emitFileUpdate(repoId, "create", { branch, filePath });
  realtimeService.emitRepositoryUpdate(repoId, "update", { branch });

  return fullPath;
};

/* ========================================= */
/* READ FILE */
/* ========================================= */

const readFile = async ({
  repoId,
  branch = "main",
  filePath,
}) => {
  const { fullPath } =
    resolveRepositoryFilePath({
      repoId,
      branch,
      filePath,
    });

  const exists =
    await fs.pathExists(fullPath);

  if (!exists) {
    throw new Error("File not found");
  }

  return await fs.readFile(
    fullPath,
    "utf-8"
  );
};

/* ========================================= */
/* UPDATE FILE */
/* ========================================= */

const updateFile = async ({
  repoId,
  branch = "main",
  filePath,
  content = "",
}) => {
  const { fullPath } =
    resolveRepositoryFilePath({
      repoId,
      branch,
      filePath,
    });

  const exists =
    await fs.pathExists(fullPath);

  if (!exists) {
    throw new Error("File not found");
  }

  await fs.writeFile(
    fullPath,
    content,
    "utf-8"
  );

  realtimeService.emitFileUpdate(repoId, "create", { branch, filePath });
  realtimeService.emitRepositoryUpdate(repoId, "update", { branch });

  return fullPath;
};

/* ========================================= */
/* DELETE FILE */
/* ========================================= */

const deleteFile = async ({
  repoId,
  branch = "main",
  filePath,
}) => {
  const { fullPath } =
    resolveRepositoryFilePath({
      repoId,
      branch,
      filePath,
    });

  const exists =
    await fs.pathExists(fullPath);

  if (!exists) {
    throw new Error("File not found");
  }

  await fs.remove(fullPath);

  realtimeService.emitFileUpdate(repoId, "delete", { branch, filePath });
  realtimeService.emitRepositoryUpdate(repoId, "update", { branch });

  return fullPath;
};

/* ========================================= */
/* CREATE BRANCH STRUCTURE */
/* ========================================= */

const createBranchStructure = async ({
  repoId,
  sourceBranch = "main",
  newBranch,
}) => {
  if (!newBranch) {
    throw new Error("Branch name is required");
  }

  const sourcePath =
    getBranchPath(repoId, sourceBranch);

  const newBranchPath =
    getBranchPath(repoId, newBranch);

  await fs.ensureDir(sourcePath);

  if (await fs.pathExists(newBranchPath)) {
    throw new Error("Branch folder already exists");
  }

  await fs.copy(sourcePath, newBranchPath);

  return newBranchPath;
};

/* ========================================= */
/* DELETE BRANCH STRUCTURE */
/* ========================================= */

const deleteBranchStructure = async ({
  repoId,
  branch,
}) => {
  if (!branch || branch === "main") {
    throw new Error("Default branch cannot be deleted");
  }

  const branchPath =
    getBranchPath(repoId, branch);

  await fs.remove(branchPath);

  return branchPath;
};

/* ========================================= */
/* COPY REPOSITORY BRANCH */
/* ========================================= */

const copyRepositoryBranch = async ({
  sourceRepoId,
  targetRepoId,
  branch = "main",
}) => {
  const sourcePath =
    getBranchPath(sourceRepoId, branch);

  const targetPath =
    getBranchPath(targetRepoId, branch);

  await fs.ensureDir(sourcePath);

  await fs.ensureDir(path.dirname(targetPath));

  await fs.copy(sourcePath, targetPath, {
    overwrite: true,
  });

  return targetPath;
};

/* ========================================= */
/* GET REPOSITORY TREE */
/* ========================================= */

const getRepositoryTree = async (
  repoIdOrOptions,
  branchArg = "main"
) => {
  const repoId =
    typeof repoIdOrOptions === "object"
      ? repoIdOrOptions.repoId
      : repoIdOrOptions;

  const branch =
    typeof repoIdOrOptions === "object"
      ? repoIdOrOptions.branch || "main"
      : branchArg;

  const branchPath =
    getBranchPath(repoId, branch);

  await fs.ensureDir(branchPath);

  const buildTree = async (
    currentPath,
    basePath = ""
  ) => {
    const items =
      await fs.readdir(currentPath);

    const tree = [];

    for (const item of items) {
      const itemPath = path.join(
        currentPath,
        item
      );

      const stats =
        await fs.stat(itemPath);

      const relativePath =
        path
          .join(basePath, item)
          .split(path.sep)
          .join("/");

      if (stats.isDirectory()) {
        tree.push({
          name: item,
          path: relativePath,
          type: "dir",
          children: await buildTree(
            itemPath,
            relativePath
          ),
        });
      } else {
        tree.push({
          name: item,
          path: relativePath,
          type: "file",
          size: stats.size,
        });
      }
    }

    return tree;
  };

  return await buildTree(branchPath);
};

module.exports = {
  ensureRepositoriesRoot,

  getRepositoryPath,
  getBranchPath,

  createRepositoryStructure,
  deleteRepositoryStructure,

  createFile,
  createFolder,
  readFile,
  updateFile,
  deleteFile,

  createBranchStructure,
  deleteBranchStructure,
  copyRepositoryBranch,

  getRepositoryTree,
};
