// src/Routes.jsx

import React, { useEffect } from "react";
import {
  useNavigate,
  useRoutes,
  Navigate,
} from "react-router-dom";

/* PAGES */
import Dashboard from "../components/dashboard/Dashboard";
import Login from "../components/auth/Login";
import Signup from "../components/auth/Signup";
import Profile from "../components/user/Profile";

import CreateRepo from "../components/repo/CreateRepo";
import RepoDetails from "../components/repo/RepoDetails";

import IssueList from "../components/issue/IssueList";
import CreateIssue from "../components/issue/CreateIssue";
import IssueDetails from "../components/issue/IssueDetails";

import CreatePullRequest from "../components/pullRequest/CreatePullRequest";
import PullRequestDetails from "../components/pullRequest/PullRequestDetails";

import Projects from "../pages/Projects";
import ProjectDetail from "../pages/ProjectDetail";
import Organizations from "../pages/Organizations";
import OrganizationProfile from "../pages/OrganizationProfile";
import OrganizationSettings from "../pages/OrganizationSettings";
import OrganizationMembers from "../pages/OrganizationMembers";
import OrganizationRepositories from "../pages/OrganizationRepositories";
import OrganizationProjects from "../pages/OrganizationProjects";
import Teams from "../pages/Teams";
import TeamDetail from "../pages/TeamDetail";
import TeamSettings from "../pages/TeamSettings";

import MonitoringDashboard from "../pages/MonitoringDashboard";
import FinOpsDashboard from "../pages/FinOpsDashboard";

/* AUTH CONTEXT */
import { useAuth } from "../context/AuthContext";

/* ---------------------------------- */
/* PRIVATE ROUTE */
/* ---------------------------------- */
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/auth" replace />;
};

/* ---------------------------------- */
/* PUBLIC AUTH ROUTE */
/* ---------------------------------- */
const PublicAuthRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  return token ? <Navigate to="/" replace /> : children;
};

/* ---------------------------------- */
/* MAIN ROUTES */
/* ---------------------------------- */
const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (userId && !currentUser) {
      setCurrentUser(userId);
    }

    if (!userId && window.location.pathname !== "/auth" &&
        window.location.pathname !== "/signup") {
      navigate("/auth");
    }
  }, [currentUser, navigate, setCurrentUser]);

  const element = useRoutes([
    /* DASHBOARD */
    {
      path: "/",
      element: (
        <PrivateRoute>
          <Dashboard />
        </PrivateRoute>
      ),
    },

    /* LOGIN */
    {
      path: "/auth",
      element: (
        <PublicAuthRoute>
          <Login />
        </PublicAuthRoute>
      ),
    },

    /* SIGNUP */
    {
      path: "/signup",
      element: (
        <PublicAuthRoute>
          <Signup />
        </PublicAuthRoute>
      ),
    },

    /* PROFILE */
    {
      path: "/profile",
      element: (
        <PrivateRoute>
          <Profile />
        </PrivateRoute>
      ),
    },
    {
      path: "/profile/:id",
      element: (
        <PrivateRoute>
          <Profile />
        </PrivateRoute>
      ),
    },

    /* CREATE REPO */
    {
      path: "/create",
      element: (
        <PrivateRoute>
          <CreateRepo />
        </PrivateRoute>
      ),
    },

    /* REPO DETAILS */
    {
      path: "/repo/:id",
      element: (
        <PrivateRoute>
          <RepoDetails />
        </PrivateRoute>
      ),
    },

    /* ISSUE LIST */
    {
      path: "/issues",
      element: (
        <PrivateRoute>
          <IssueList />
        </PrivateRoute>
      ),
    },

    /* CREATE ISSUE */
    {
      path: "/issue/create/:repoId",
      element: (
        <PrivateRoute>
          <CreateIssue />
        </PrivateRoute>
      ),
    },

    /* ISSUE DETAIL */
    {
      path: "/repo/:repoId/issue/:id",
      element: (
        <PrivateRoute>
          <IssueDetails />
        </PrivateRoute>
      ),
    },

    /* CREATE PULL REQUEST */
    {
      path: "/repo/:repoId/pull-requests/create",
      element: (
        <PrivateRoute>
          <CreatePullRequest />
        </PrivateRoute>
      ),
    },

    /* PULL REQUEST DETAIL */
    {
      path: "/repo/:repoId/pull-request/:id",
      element: (
        <PrivateRoute>
          <PullRequestDetails />
        </PrivateRoute>
      ),
    },

    /* PROJECTS */
    {
      path: "/projects",
      element: (
        <PrivateRoute>
          <Projects />
        </PrivateRoute>
      ),
    },
    {
      path: "/projects/:id",
      element: (
        <PrivateRoute>
          <ProjectDetail />
        </PrivateRoute>
      ),
    },

    /* ORGANIZATIONS */
    {
      path: "/orgs",
      element: (
        <PrivateRoute>
          <Organizations />
        </PrivateRoute>
      ),
    },
    {
      path: "/orgs/:id",
      element: (
        <PrivateRoute>
          <OrganizationProfile />
        </PrivateRoute>
      ),
    },
    {
      path: "/orgs/:id/settings",
      element: (
        <PrivateRoute>
          <OrganizationSettings />
        </PrivateRoute>
      ),
    },
    {
      path: "/orgs/:id/members",
      element: (
        <PrivateRoute>
          <OrganizationMembers />
        </PrivateRoute>
      ),
    },
    {
      path: "/orgs/:id/repositories",
      element: (
        <PrivateRoute>
          <OrganizationRepositories />
        </PrivateRoute>
      ),
    },
    {
      path: "/orgs/:id/projects",
      element: (
        <PrivateRoute>
          <OrganizationProjects />
        </PrivateRoute>
      ),
    },

    /* TEAMS */
    {
      path: "/teams",
      element: (
        <PrivateRoute>
          <Teams />
        </PrivateRoute>
      ),
    },
    {
      path: "/teams/:id",
      element: (
        <PrivateRoute>
          <TeamDetail />
        </PrivateRoute>
      ),
    },
    {
      path: "/teams/:id/settings",
      element: (
        <PrivateRoute>
          <TeamSettings />
        </PrivateRoute>
      ),
    },

    /* PLATFORM */
    {
      path: "/monitoring",
      element: (
        <PrivateRoute>
          <MonitoringDashboard />
        </PrivateRoute>
      ),
    },
    {
      path: "/finops",
      element: (
        <PrivateRoute>
          <FinOpsDashboard />
        </PrivateRoute>
      ),
    },

    /* FALLBACK */
    {
      path: "*",
      element: <Navigate to="/" replace />,
    },
  ]);

  return element;
};

export default ProjectRoutes;
