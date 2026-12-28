import React, {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import Navbar from "../common/Navbar";
import Skeleton from "../common/Skeleton";
import ConflictEditor from "../conflicts/conflictEditor";
import MergeConflictModal from "../conflicts/MergeConflictModal";

import socket from "../../api/websocket.api";

import {
  getUserRepos,
  getAllRepos,
} from "../../api/repo.api";

import {
  resolveConflict,
} from "../../api/conflictApi";

import apiClient from "../../api/apiClient";

import "../../styles/dashboard.css";

const Dashboard = () => {

  const navigate = useNavigate();

  /* ========================================
      STATES
  ======================================== */

  const [repositories, setRepositories] =
    useState([]);

  const [
    suggestedRepositories,
    setSuggestedRepositories,
  ] = useState([]);

  const [
    filteredRepos,
    setFilteredRepos,
  ] = useState([]);

  const [activities, setActivities] =
    useState([]);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  /* ========================================
      MERGE CONFLICT STATES
  ======================================== */

  const [
    showConflictModal,
    setShowConflictModal,
  ] = useState(false);

  const [
    mergeConflicts,
    setMergeConflicts,
  ] = useState([]);

  const [
    resolvingConflict,
    setResolvingConflict,
  ] = useState(false);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [showEditor, setShowEditor] =
    useState(false);

  const [
    selectedConflict,
    setSelectedConflict,
  ] = useState(null);

  const username =
    localStorage.getItem("username") ||
    "Developer";

  const userId =
    localStorage.getItem("userId");

  /* ========================================
      SOCKET CONNECTION
  ======================================== */

  useEffect(() => {

    if (!socket) return;

    const repositoryId =
      "6a12c41939a62435ec0dd4a2";

    socket.emit(
      "join-repository",
      repositoryId
    );

    console.log(
      "✅ Joined repository room:",
      repositoryId
    );

    const handleMergeConflict =
      (data) => {

        console.log(
          "⚠️ Merge Conflict:",
          data
        );

        setMergeConflicts(
          data.conflicts || []
        );

        setShowConflictModal(true);

      };

    socket.on(
      "merge-conflict",
      handleMergeConflict
    );

    return () => {

      socket.off(
        "merge-conflict",
        handleMergeConflict
      );

    };

  }, []);

  /* ========================================
      FETCH DASHBOARD DATA
  ======================================== */

  useEffect(() => {

    const fetchDashboardData =
      async () => {

        try {

          const [
            userReposRes,
            allReposRes,
          ] = await Promise.all([
            getUserRepos(userId),
            getAllRepos(),
          ]);

          const myReposPayload = userReposRes?.data?.data || userReposRes?.data;
          const allReposPayload = allReposRes?.data?.data || allReposRes?.data;

          const myRepos =
            myReposPayload?.repositories || [];

          setRepositories(myRepos);
          setFilteredRepos(myRepos);

          setSuggestedRepositories(
            allReposPayload?.repositories || []
          );

          try {
            const activityRes = await apiClient.get("/api/activity");
            
            const payload = activityRes.data?.data || activityRes.data;

            if (payload?.success || activityRes.data?.success) {
              setActivities(payload?.activities || []);
            }
          } catch {

            console.log(
              "Activity fetch skipped"
            );

          }

        } catch (error) {

          console.error(
            "Dashboard fetch error:",
            error
          );

        } finally {

          setLoading(false);

        }

      };

    fetchDashboardData();

  }, [userId]);

  /* ========================================
      SEARCH FILTER
  ======================================== */

  useEffect(() => {

    const filtered =
      repositories.filter((repo) =>
        repo.name
          .toLowerCase()
          .includes(
            searchQuery.toLowerCase()
          )
      );

    setFilteredRepos(filtered);

  }, [
    searchQuery,
    repositories,
  ]);

  /* ========================================
      CONFLICT RESOLUTION
  ======================================== */

  const handleAcceptSource =
    async (conflict) => {

      try {

        setResolvingConflict(true);

        const response =
          await resolveConflict({
            filename:
              conflict.filename,

            resolvedCode:
              conflict.sourceContent,
          });

        if (
          response.data.success
        ) {

          setSuccessMessage(
            "Source branch accepted successfully"
          );

          setShowConflictModal(false);

          setMergeConflicts([]);

          setTimeout(() => {

            setSuccessMessage("");

          }, 3000);

        }

      } catch (error) {

        console.error(error);

      } finally {

        setResolvingConflict(false);

      }

    };

  const handleAcceptTarget =
    async (conflict) => {

      try {

        setResolvingConflict(true);

        const response =
          await resolveConflict({
            filename:
              conflict.filename,

            resolvedCode:
              conflict.targetContent,
          });

        if (
          response.data.success
        ) {

          setSuccessMessage(
            "Target branch accepted successfully"
          );

          setShowConflictModal(false);

          setMergeConflicts([]);

          setTimeout(() => {

            setSuccessMessage("");

          }, 3000);

        }

      } catch (error) {

        console.error(error);

      } finally {

        setResolvingConflict(false);

      }

    };

  const handleManualResolve =
    (conflict) => {

      setSelectedConflict(conflict);

      setShowEditor(true);

    };

  const handleSaveResolution =
    async (resolvedCode) => {

      try {

        const response =
          await resolveConflict({
            filename:
              selectedConflict.filename,

            resolvedCode,
          });

        if (
          response.data.success
        ) {

          setSuccessMessage(
            "Conflict resolved manually"
          );

          setShowEditor(false);

          setShowConflictModal(false);

          setMergeConflicts([]);

          setSelectedConflict(null);

          setTimeout(() => {

            setSuccessMessage("");

          }, 3000);

        }

      } catch (error) {

        console.error(
          "Manual resolve error:",
          error
        );

      }

    };

  /* ========================================
      DASHBOARD STATS
  ======================================== */

  const totalRepos =
    repositories.length;

  const publicRepos =
    repositories.filter(
      (repo) =>
        repo.visibility ===
        "public"
    ).length;

  const privateRepos =
    repositories.filter(
      (repo) =>
        repo.visibility ===
        "private"
    ).length;

  /* ========================================
      ACTIVITY HELPERS
  ======================================== */

  const getActivityIcon = (
    type
  ) => {

    const icons = {
      REPO_CREATED: "🚀",
      ISSUE_CREATED: "🐞",
      STARRED_REPO: "⭐",
      FOLLOWED_USER: "👤",
    };

    return icons[type] || "⚡";

  };

  const getActivityText = (
    activity
  ) => {

    const actor =
      activity.user?.username ===
      username
        ? "You"
        : activity.user
            ?.username;

    const actionMap = {

      REPO_CREATED:
        `${actor} created ${activity.metadata?.repoName}`,

      ISSUE_CREATED:
        `${actor} opened issue in ${activity.metadata?.repoName}`,

      STARRED_REPO:
        `${actor} starred ${activity.metadata?.repoName}`,

      FOLLOWED_USER:
        `${actor} followed ${activity.metadata?.targetUsername}`,
    };

    return (
      actionMap[
        activity.actionType
      ] || "Performed an action"
    );

  };

  /* ========================================
      JSX
  ======================================== */

  return (
    <>

      <Navbar />

      {/* SUCCESS TOAST */}

      {successMessage && (

        <div className="success-toast">

          ✅ {successMessage}

        </div>

      )}

      <section className="dashboard-wrapper">

        {/* LEFT SIDEBAR */}

        <aside className="dashboard-sidebar">

          <h3 className="sidebar-title">
            Suggested Repositories
          </h3>

          {suggestedRepositories
            .slice(0, 6)
            .map((repo) => (

              <div
                className="mini-card"
                key={repo._id}
                onClick={() =>
                  navigate(
                    `/repo/${repo._id}`
                  )
                }
              >

                <h4>{repo.name}</h4>

                <p>
                  {repo.description ||
                    "No description"}
                </p>

              </div>

            ))}

        </aside>

        {/* MAIN */}

        <main className="dashboard-main">

          {/* HERO */}

          <div className="hero-box">

            <div>

              <h1>
                Welcome back,{" "}
                <span>
                  {username}
                </span>{" "}
                👋
              </h1>

              <p>
                Manage your repositories,
                pull requests,
                branches,
                commits,
                and AI reviews
                from one place.
              </p>

              <button
                className="btn btn-primary btn-glow"
                onClick={() =>
                  navigate("/create")
                }
              >
                + New Repository
              </button>

            </div>

          </div>

          {/* STATS */}

          <div className="stats-grid">

            <div className="stat-card">
              <h4>{totalRepos}</h4>
              <p>Repositories</p>
            </div>

            <div className="stat-card">
              <h4>{publicRepos}</h4>
              <p>Public</p>
            </div>

            <div className="stat-card">
              <h4>{privateRepos}</h4>
              <p>Private</p>
            </div>

            <div className="stat-card">
              <h4>
                {
                  suggestedRepositories.length
                }
              </h4>
              <p>Discover</p>
            </div>

          </div>

          {/* SEARCH */}

          <div className="dashboard-top">

            <h2>
              Your Repositories
            </h2>

            <input
              type="text"
              placeholder="Search repositories..."
              className="premium-search"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />

          </div>

          {/* REPOSITORIES */}

          {loading ? (

            <div className="repo-list">

              <Skeleton type="repo" />
              <Skeleton type="repo" />
              <Skeleton type="repo" />

            </div>

          ) : filteredRepos.length >
            0 ? (

            <div className="repo-list">

              {filteredRepos.map(
                (repo) => (

                  <div
                    className="repo-card"
                    key={repo._id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '20px 24px',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                    onClick={() =>
                      navigate(
                        `/repo/${repo._id}`
                      )
                    }
                  >

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '16px', margin: 0 }}>
                      <h3 style={{ color: 'var(--primary)', fontSize: 'clamp(18px, 1.5vw, 22px)', fontWeight: 900, margin: 0 }}>
                        {repo.name}
                      </h3>
                      <span className="public-badge">
                        {repo.visibility === "private" ? "Private" : "Public"}
                      </span>
                    </div>

                    {repo.description && (
                      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0, width: '100%' }}>
                        {repo.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', color: 'var(--text-muted)', fontSize: '13px', margin: 0, width: '100%' }}>
                      ⭐{" "}
                      {repo.stars?.length || 0}
                      {" • "}
                      Updated{" "}
                      {new Date(
                        repo.updatedAt
                      ).toLocaleDateString()}
                    </div>

                  </div>

                )
              )}

            </div>

          ) : (

            <div className="empty-state">

              <p>
                No repositories found.
              </p>

              <button
                className="btn btn-primary"
                onClick={() =>
                  navigate("/create")
                }
              >
                Create Repository
              </button>

            </div>

          )}

        </main>

        {/* RIGHT SIDEBAR */}

        <aside className="dashboard-sidebar">

          <h3 className="sidebar-title">
            Recent Activity
          </h3>

          {activities.length > 0 ? (

            activities
              .slice(0, 10)
              .map((activity) => (

                <div
                  className="event-card"
                  key={activity._id}
                >

                  <p>

                    {getActivityIcon(
                      activity.actionType
                    )}{" "}

                    {getActivityText(
                      activity
                    )}

                  </p>

                  <span>

                    {new Date(
                      activity.createdAt
                    ).toLocaleDateString()}

                  </span>

                </div>

              ))

          ) : (

            <div className="event-card">

              <p>
                No recent activity yet.
              </p>

            </div>

          )}

        </aside>

      </section>

      {/* ========================================
          MERGE CONFLICT MODAL
      ======================================== */}

      <MergeConflictModal
        isOpen={showConflictModal}
        conflicts={mergeConflicts}
        resolving={resolvingConflict}
        onClose={() =>
          setShowConflictModal(false)
        }
        onAcceptSource={
          handleAcceptSource
        }
        onAcceptTarget={
          handleAcceptTarget
        }
        onManualResolve={
          handleManualResolve
        }
      />

      {/* ========================================
          CONFLICT EDITOR
      ======================================== */}

      {showEditor &&
        selectedConflict && (

          <ConflictEditor
            conflict={selectedConflict}
            onClose={() => {

              setShowEditor(false);

              setSelectedConflict(null);

            }}
            onSave={
              handleSaveResolution
            }
          />

      )}

    </>
  );
};

export default Dashboard;
