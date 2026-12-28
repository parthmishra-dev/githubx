import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import toast from "react-hot-toast";

import ReactMarkdown from "react-markdown";

import Navbar from "../common/Navbar";

import LoadingSpinner from "../common/LoadingSpinner";

import {
  getRepoById,
  getRepositoryTree,
  starRepo,
  forkRepo,
  deleteRepo,
  updateRepo,
  getRepoStats,
} from "../../api/repo.api";

import {
  createFile,
  createFolder,
  readFile,
  updateFile,
  deleteFile,
} from "../../api/file.api";

import {
  createBranch,
  getBranches,
} from "../../api/branch.api";

import {
  createCommit,
  getCommits,
} from "../../api/commit.api";


import RepoIssuesTab from "./RepoIssuesTab";
import RepoPullRequestsTab from "./RepoPullRequestsTab";
import RepoInsightsTab from "./RepoInsightsTab";
import RepoDeploymentsTab from "./RepoDeploymentsTab";
import RepoCopilotTab from "./RepoCopilotTab";
import RepoSettingsTab from "./RepoSettingsTab";
import RepoActivityTab from "./RepoActivityTab";
import RepoActionsTab from "./RepoActionsTab";
import RepoSearchTab from "./RepoSearchTab";
import FileAIPanel from "./FileAIPanel";

import "../../styles/repo.css";
import { confirmDialog } from '../../utils/confirmDialog';

const RepoDetails = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const [repo, setRepo] =
    useState(null);

  const [stats, setStats] = 
    useState(null);

  const [tree, setTree] =
    useState([]);

  const [branches, setBranches] =
    useState([]);

  const [selectedBranch, setSelectedBranch] =
    useState("main");

  const [commits, setCommits] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [starLoading, setStarLoading] =
    useState(false);

  const [forkLoading, setForkLoading] =
    useState(false);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const [readmeLoading, setReadmeLoading] =
    useState(false);

  const [editReadme, setEditReadme] =
    useState(false);

  const [readmeText, setReadmeText] =
    useState("");

  const [filePath, setFilePath] =
    useState("");

  const [fileContent, setFileContent] =
    useState("");

  const [folderPath, setFolderPath] =
    useState("");

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [selectedFileContent, setSelectedFileContent] =
    useState("");

  const [newBranchName, setNewBranchName] =
    useState("");

  const [commitMessage, setCommitMessage] =
    useState("");

  const [workspaceLoading, setWorkspaceLoading] =
    useState(false);

  const [activeTab, setActiveTab] =
    useState(location.state?.activeTab || "code");

  const username =
    localStorage.getItem(
      "username"
    );

  const currentUserId =
    localStorage.getItem(
      "userId"
    );

  /* Helper to unwrap standardized API responses */
  const unwrap = (axiosRes) => axiosRes.data.data || axiosRes.data;

  const fetchRepo =
    useCallback(async () => {
      try {
        const repoRes =
          await getRepoById(id);

        const repoData =
          unwrap(repoRes).repository;

        setRepo(repoData);

        setReadmeText(
          repoData.readme ||
            `# ${repoData.name}\n\n${
              repoData.description ||
              ""
            }`
        );

        /* FETCH REAL FILE TREE */

        const treeRes =
          await getRepositoryTree(
            id,
            selectedBranch
          );

        setTree(
          unwrap(treeRes).tree ||
            []
        );

        const [
          branchRes,
          commitRes,
          statsRes,
        ] = await Promise.allSettled([
          getBranches(id),
          getCommits(id),
          getRepoStats(id),
        ]);

        setBranches(
          branchRes.status ===
            "fulfilled"
            ? unwrap(branchRes.value)
                .branches || []
            : []
        );

        setCommits(
          commitRes.status ===
            "fulfilled"
            ? unwrap(commitRes.value)
                .commits || []
            : []
        );

        if (statsRes.status === "fulfilled") {
          setStats(unwrap(statsRes.value).stats);
        }
      } catch (error) {
        toast.error(
          "Failed to load repository"
        );

        console.log(error);
      } finally {
        setLoading(false);
      }
    }, [id, selectedBranch]);

  useEffect(() => {
    fetchRepo();
  }, [fetchRepo]);

  /* ===================================== */
  /* STAR REPOSITORY */
  /* ===================================== */

  const handleStar =
    async () => {
      try {
        setStarLoading(true);

        await starRepo(id);

        toast.success(
          "Repository starred ⭐"
        );

        fetchRepo();
      } catch {
        toast.error(
          "Failed to star repository"
        );
      } finally {
        setStarLoading(false);
      }
    };

  /* ===================================== */
  /* FORK REPOSITORY */
  /* ===================================== */

  const handleFork =
    async () => {
      try {
        setForkLoading(true);

        await forkRepo(id);

        toast.success(
          "Repository forked 🍴"
        );

        fetchRepo();
      } catch {
        toast.error(
          "Failed to fork repository"
        );
      } finally {
        setForkLoading(false);
      }
    };

  /* ===================================== */
  /* DELETE REPOSITORY */
  /* ===================================== */

  const handleDelete =
    async () => {
      const confirmDelete =
        await confirmDialog(
          "Delete this repository permanently?"
        );

      if (!confirmDelete)
        return;

      try {
        setDeleteLoading(true);

        await deleteRepo(id);

        toast.success(
          "Repository deleted"
        );

        navigate("/");
      } catch {
        toast.error(
          "Failed to delete repository"
        );
      } finally {
        setDeleteLoading(false);
      }
    };

  /* ===================================== */
  /* SAVE README */
  /* ===================================== */

  const saveReadme =
    async () => {
      try {
        setReadmeLoading(true);

        await updateRepo(id, {
          readme:
            readmeText,
        });

        toast.success(
          "README updated successfully"
        );

        setEditReadme(false);
      } catch {
        toast.error(
          "Failed to update README"
        );
      } finally {
        setReadmeLoading(false);
      }
    };

  /* ===================================== */
  /* FILE AND BRANCH WORKSPACE */
  /* ===================================== */

  const refreshWorkspace =
    async () => {
      const [
        treeRes,
        branchRes,
        commitRes,
      ] = await Promise.allSettled([
        getRepositoryTree(
          id,
          selectedBranch
        ),
        getBranches(id),
        getCommits(id),
      ]);

      if (
        treeRes.status ===
        "fulfilled"
      ) {
        setTree(
          unwrap(treeRes.value).tree ||
            []
        );
      }

      if (
        branchRes.status ===
        "fulfilled"
      ) {
        setBranches(
          unwrap(branchRes.value)
            .branches || []
        );
      }

      if (
        commitRes.status ===
        "fulfilled"
      ) {
        setCommits(
          unwrap(commitRes.value)
            .commits || []
        );
      }
    };

  const handleCreateFile =
    async () => {
      if (!filePath.trim()) {
        toast.error(
          "File path is required"
        );
        return;
      }

      try {
        setWorkspaceLoading(true);

        await createFile({
          repoId: id,
          branch:
            selectedBranch,
          filePath:
            filePath.trim(),
          content:
            fileContent,
        });

        toast.success(
          "File created"
        );

        setFilePath("");
        setFileContent("");

        await refreshWorkspace();
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to create file"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleCreateFolder =
    async () => {
      if (!folderPath.trim()) {
        toast.error(
          "Folder path is required"
        );
        return;
      }

      try {
        setWorkspaceLoading(true);

        await createFolder({
          repoId: id,
          branch:
            selectedBranch,
          folderPath:
            folderPath.trim(),
        });

        toast.success(
          "Folder created"
        );

        setFolderPath("");

        await refreshWorkspace();
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to create folder"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleOpenFile =
    async (item) => {
      if (item.type !== "file")
        return;

      try {
        setWorkspaceLoading(true);

        const response =
          await readFile({
            repoId: id,
            branch:
              selectedBranch,
            filePath:
              item.path,
          });

        setSelectedFile(item);
        setSelectedFileContent(
          unwrap(response).content ||
            ""
        );
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to open file"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleSaveFile =
    async () => {
      if (!selectedFile) return;

      try {
        setWorkspaceLoading(true);

        await updateFile({
          repoId: id,
          branch:
            selectedBranch,
          filePath:
            selectedFile.path,
          content:
            selectedFileContent,
        });

        toast.success(
          "File updated"
        );

        await refreshWorkspace();
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to update file"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleDeleteFile =
    async () => {
      if (!selectedFile) return;

      const confirmDelete =
        await confirmDialog(
          `Delete ${selectedFile.path}?`
        );

      if (!confirmDelete) return;

      try {
        setWorkspaceLoading(true);

        await deleteFile({
          repoId: id,
          branch:
            selectedBranch,
          filePath:
            selectedFile.path,
        });

        toast.success(
          "File deleted"
        );

        setSelectedFile(null);
        setSelectedFileContent("");

        await refreshWorkspace();
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to delete file"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleCreateBranch =
    async () => {
      if (!newBranchName.trim()) {
        toast.error(
          "Branch name is required"
        );
        return;
      }

      try {
        setWorkspaceLoading(true);

        await createBranch({
          repositoryId: id,
          branchName:
            newBranchName.trim(),
          sourceBranch:
            selectedBranch,
        });

        toast.success(
          "Branch created"
        );

        setSelectedBranch(
          newBranchName.trim()
        );

        setNewBranchName("");
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to create branch"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  const handleCreateCommit =
    async () => {
      if (!commitMessage.trim()) {
        toast.error(
          "Commit message is required"
        );
        return;
      }

      try {
        setWorkspaceLoading(true);

        await createCommit({
          repositoryId: id,
          branch:
            selectedBranch,
          message:
            commitMessage.trim(),
        });

        toast.success(
          "Commit created"
        );

        setCommitMessage("");

        await refreshWorkspace();
      } catch (error) {
        toast.error(
          error.response?.data
            ?.message ||
            "Failed to create commit"
        );
      } finally {
        setWorkspaceLoading(false);
      }
    };

  /* ===================================== */
  /* COPY CLONE LINK */
  /* ===================================== */

  const copyCloneLink =
    async () => {
      try {
        await navigator.clipboard.writeText(
          `${window.location.origin}/repo/${id}`
        );

        toast.success(
          "Clone link copied 📋"
        );
      } catch {
        toast.error(
          "Failed to copy link"
        );
      }
    };

  /* ===================================== */
  /* DOWNLOAD REPOSITORY */
  /* ===================================== */

  const downloadRepo =
    () => {
      const blob =
        new Blob(
          [
            `Repository: ${repo.name}`,
          ],
          {
            type: "text/plain",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const a =
        document.createElement(
          "a"
        );

      a.href = url;

      a.download =
        `${repo.name}.txt`;

      a.click();

      URL.revokeObjectURL(
        url
      );

      toast.success(
        "Repository downloaded 📦"
      );
    };

  /* ===================================== */
  /* LOADING */
  /* ===================================== */

  if (loading) {
    return (
      <>
        <Navbar />

        <div
          style={{
            marginTop:
              "120px",
          }}
        >
          <LoadingSpinner />
        </div>
      </>
    );
  }

  /* ===================================== */
  /* REPO NOT FOUND */
  /* ===================================== */

  if (!repo) {
    return (
      <>
        <Navbar />

        <div className="repo-page">
          <div className="repo-container">
            <div className="empty-box">
              Repository not
              found.
            </div>
          </div>
        </div>
      </>
    );
  }

  const isOwner =
    repo.owner?.username === username || (repo.ownerType === "organization" && currentUserId != null);

  const renderTreeItems =
    (items, depth = 0) =>
      items.map((item) => (
        <div
          key={item.path}
          className="file-tree-item"
        >
          <div
            className="file-row"
            style={{
              paddingLeft:
                depth * 18,
              cursor:
                item.type === "file"
                  ? "pointer"
                  : "default",
            }}
            onClick={() =>
              handleOpenFile(item)
            }
          >
            <span>
              {item.type === "dir"
                ? "📁"
                : "📄"}
            </span>

            <span>
              {item.name}
            </span>
          </div>

          {item.children?.length >
            0 &&
            renderTreeItems(
              item.children,
              depth + 1
            )}
        </div>
      ));

  return (
    <>
      <Navbar />

      <div className="repo-page">
        <div className="repo-container">

          {/* ===================================== */}
          {/* HEADER */}
          {/* ===================================== */}

          <div className="repo-header">

            <div className="repo-header-left">

              <h1 className="repo-title">

                <span>
                  {repo.ownerType === "organization" ? (repo.organization?.name || repo.organization?.slug || "Organization") : repo.owner?.username}
                </span>

                <span className="slash">
                  /
                </span>

                <span className="repo-name">
                  {repo.name}
                </span>
              </h1>

              <p className="repo-description">
                {repo.description ||
                  "No description provided."}
              </p>

              <div className="repo-tags">

                <span className="repo-badge">
                  {repo.visibility ===
                  "private"
                    ? "🔒 Private"
                    : "🌍 Public"}
                </span>

                <span className="repo-badge">
                  ⭐{" "}
                  {repo.stars
                    ?.length ||
                    0}
                </span>

                <span className="repo-badge">
                  🍴{" "}
                  {repo.forks ||
                    0}
                </span>

                <span className="repo-badge">
                  🐞{" "}
                  {repo.issues
                    ?.length ||
                    0}
                </span>

                {stats && (
                  <>
                    <span className="repo-badge">📄 {stats.totalFiles} Files</span>
                    <span className="repo-badge">🔄 {stats.totalCommits} Commits</span>
                    <span className="repo-badge">💾 {stats.size}</span>
                  </>
                )}
              </div>
            </div>

            {/* ACTIONS */}

            <div className="repo-actions">

              <button
                className={`repo-action-btn ${
                  repo.stars?.includes(
                    currentUserId
                  )
                    ? "active-star"
                    : ""
                }`}
                onClick={
                  handleStar
                }
                disabled={
                  starLoading
                }
              >
                {starLoading
                  ? "..."
                  : "⭐ Star"}
              </button>

              <button
                className="repo-action-btn"
                onClick={
                  handleFork
                }
                disabled={
                  forkLoading
                }
              >
                {forkLoading
                  ? "..."
                  : "🍴 Fork"}
              </button>

              <button
                className="repo-action-btn"
                onClick={
                  copyCloneLink
                }
              >
                📋 Clone
              </button>

              <button
                className="repo-action-btn"
                onClick={
                  downloadRepo
                }
              >
                📦 Download
              </button>

              {isOwner && (
                <button
                  className="repo-action-btn delete-btn"
                  onClick={
                    handleDelete
                  }
                  disabled={
                    deleteLoading
                  }
                >
                  {deleteLoading
                    ? "..."
                    : "🗑 Delete"}
                </button>
              )}
            </div>
          </div>

          {/* ===================================== */}
          {/* TABS */}
          {/* ===================================== */}

          <div className="repo-tabs">

            <div className={`repo-tab ${activeTab === "code" ? "active" : ""}`} onClick={() => setActiveTab("code")}>
              📁 Code
            </div>

            <div className={`repo-tab ${activeTab === "issues" ? "active" : ""}`} onClick={() => setActiveTab("issues")}>
              🐞 Issues
            </div>

            <div className={`repo-tab ${activeTab === "pullRequests" ? "active" : ""}`} onClick={() => setActiveTab("pullRequests")}>
              🔀 Pull Requests
            </div>

            <div className={`repo-tab ${activeTab === "actions" ? "active" : ""}`} onClick={() => setActiveTab("actions")}>
              Actions
            </div>

            <div className={`repo-tab ${activeTab === "insights" ? "active" : ""}`} onClick={() => setActiveTab("insights")}>
              📊 Insights
            </div>

            <div className={`repo-tab ${activeTab === "deployments" ? "active" : ""}`} onClick={() => setActiveTab("deployments")}>
              🚀 Deployments
            </div>

            <div className={`repo-tab ${activeTab === "search" ? "active" : ""}`} onClick={() => setActiveTab("search")}>
              🔍 Search
            </div>

            <div className={`repo-tab ${activeTab === "copilot" ? "active" : ""}`} onClick={() => setActiveTab("copilot")}>
              🤖 Copilot
            </div>

            <div className={`repo-tab ${activeTab === "activity" ? "active" : ""}`} onClick={() => setActiveTab("activity")}>
              📈 Activity
            </div>

            {isOwner && (
              <div className={`repo-tab ${activeTab === "settings" ? "active" : ""}`} onClick={() => setActiveTab("settings")}>
                ⚙️ Settings
              </div>
            )}
          </div>

          {/* ===================================== */}
          {/* TAB CONTENT */}
          {/* ===================================== */}

          {activeTab === "issues" && (
            <RepoIssuesTab repoId={id} repoName={repo.name} />
          )}

          {activeTab === "pullRequests" && (
            <RepoPullRequestsTab repoId={id} />
          )}

          {activeTab === "actions" && (
            <RepoActionsTab repositoryId={id} />
          )}

          {activeTab === "insights" && (
            <RepoInsightsTab repo={repo} commits={commits} branches={branches} />
          )}

          {activeTab === "deployments" && (
            <RepoDeploymentsTab repoId={id} />
          )}

          {activeTab === "search" && (
            <RepoSearchTab repoId={id} />
          )}

          {activeTab === "copilot" && (
            <RepoCopilotTab />
          )}

          {activeTab === "activity" && (
            <RepoActivityTab repoId={id} />
          )}

          {activeTab === "settings" && isOwner && (
            <RepoSettingsTab repo={repo} refreshRepo={fetchRepo} />
          )}

          {activeTab === "code" && (<>
          {/* ===================================== */}
          {/* FILE TREE */}
          {/* ===================================== */}

          <div className="repo-section">

            <div className="section-header">

              <h2>
                Repository
                Files
              </h2>

              <select
                className="premium-search"
                value={selectedBranch}
                onChange={(e) => {
                  setSelectedFile(null);
                  setSelectedFileContent("");
                  setSelectedBranch(
                    e.target.value
                  );
                }}
              >
                {branches.length === 0 && (
                  <option value="main">
                    main
                  </option>
                )}

                {branches.map(
                  (branch) => (
                    <option
                      key={branch._id}
                      value={branch.name}
                    >
                      {branch.name}
                    </option>
                  )
                )}
              </select>
            </div>

            {isOwner && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    className="premium-search"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    placeholder="new-branch-name"
                    style={{ flex: 1 }}
                  />
                  <button className="repo-action-btn" onClick={handleCreateBranch} disabled={workspaceLoading}>
                    Create Branch
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    className="premium-search"
                    value={folderPath}
                    onChange={(e) => setFolderPath(e.target.value)}
                    placeholder="src/components"
                    style={{ flex: 1 }}
                  />
                  <button className="repo-action-btn" onClick={handleCreateFolder} disabled={workspaceLoading}>
                    Create Folder
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                      className="premium-search"
                      value={filePath}
                      onChange={(e) => setFilePath(e.target.value)}
                      placeholder="src/App.jsx"
                      style={{ width: '100%' }}
                    />
                    <textarea
                      className="readme-editor"
                      rows="3"
                      value={fileContent}
                      onChange={(e) => setFileContent(e.target.value)}
                      placeholder="File content..."
                      style={{ minHeight: '80px' }}
                    />
                  </div>
                  <button className="repo-action-btn" onClick={handleCreateFile} disabled={workspaceLoading}>
                    Create File
                  </button>
                </div>
              </div>
            )}

            {tree.length >
            0 ? (
              <div className="file-tree">

                {renderTreeItems(tree)}
              </div>
            ) : (
              <div className="empty-state">

                <div className="empty-icon">
                  📁
                </div>

                <h3>
                  No files
                  available
                </h3>

                <p>
                  This
                  repository
                  is currently
                  empty.
                </p>
              </div>
            )}
          </div>

          {selectedFile && (
            <div className="repo-section">
              <div className="section-header">
                <h2>{selectedFile.path}</h2>
                
                <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto', marginRight: '16px', flexWrap: 'wrap' }}>
                  {isOwner && (
                    <button
                      className="repo-action-btn delete-btn"
                      onClick={handleDeleteFile}
                      disabled={workspaceLoading}
                    >
                      Delete File
                    </button>
                  )}
                </div>
              </div>

              <textarea
                className="readme-editor"
                rows="14"
                value={selectedFileContent}
                onChange={(e) => setSelectedFileContent(e.target.value)}
                readOnly={!isOwner}
              />

              {isOwner && (
                <button
                  className="save-readme-btn"
                  onClick={handleSaveFile}
                  disabled={workspaceLoading}
                >
                  Save File
                </button>
              )}

              {/* NEW FILE AI PANEL */}
              {selectedFileContent && (
                <FileAIPanel 
                  selectedFile={selectedFile}
                  selectedFileContent={selectedFileContent}
                  setSelectedFileContent={setSelectedFileContent}
                  isOwner={isOwner}
                />
              )}
            </div>
          )}

          <div className="repo-section">
            <div className="section-header">
              <h2>
                Commit History
              </h2>
            </div>

            {isOwner && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  className="premium-search"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Describe your changes"
                  style={{ flex: 1 }}
                />
                <button className="repo-action-btn" onClick={handleCreateCommit} disabled={workspaceLoading}>
                  Commit
                </button>
              </div>
            )}

            {commits.length > 0 ? (
              commits.map((commit) => (
                <div
                  className="issue-row"
                  key={commit._id}
                >
                  <strong>
                    {commit.message}
                  </strong>
                  {" - "}
                  {commit.commitHash?.slice(
                    0,
                    8
                  )}
                  {" - "}
                  {new Date(
                    commit.createdAt
                  ).toLocaleString()}
                </div>
              ))
            ) : (
              <div className="empty-box">
                No commits yet.
              </div>
            )}
          </div>

          {/* ===================================== */}
          {/* README */}
          {/* ===================================== */}

          <div className="repo-section">

            <div className="section-header">

              <h2>
                README.md
              </h2>

              {isOwner && (
                <button
                  className="edit-readme-btn"
                  onClick={() =>
                    setEditReadme(
                      !editReadme
                    )
                  }
                >
                  {editReadme
                    ? "✕ Cancel"
                    : "✏️ Edit"}
                </button>
              )}
            </div>

            {editReadme ? (
              <div className="readme-edit-area">

                <textarea
                  className="readme-editor"
                  rows="14"
                  value={
                    readmeText
                  }
                  onChange={(
                    e
                  ) =>
                    setReadmeText(
                      e.target
                        .value
                    )
                  }
                />

                <button
                  className="save-readme-btn"
                  onClick={
                    saveReadme
                  }
                  disabled={
                    readmeLoading
                  }
                >
                  {readmeLoading
                    ? "Saving..."
                    : "💾 Save README"}
                </button>
              </div>
            ) : (
              <div className="readme-box markdown-body">
                <ReactMarkdown>
                  {
                    readmeText
                  }
                </ReactMarkdown>
              </div>
            )}
          </div>

          </>)}
        </div>
      </div>
    </>
  );
};

export default RepoDetails;
