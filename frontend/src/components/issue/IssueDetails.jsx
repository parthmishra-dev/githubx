// src/components/issue/IssueDetail.jsx
import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../common/Navbar";
import LoadingSpinner from "../common/LoadingSpinner";
import { getIssueById, addComment, updateIssue, toggleLabel, getIssueComments } from "../../api/issue.api";
import "../../styles/issue.css";

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [labelInput, setLabelInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const userId = localStorage.getItem("userId");

  const fetchIssue = useCallback(async () => {
    try {
      const res = await getIssueById(id);
      const unwrapped = res.data.data || res.data;
      setIssue(unwrapped.issue);
      
      const commentsRes = await getIssueComments(id);
      const commentsPayload = commentsRes.data.data || commentsRes.data;
      setComments(commentsPayload.comments || []);
    } catch {
      toast.error("Failed to load issue");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchIssue(); }, [fetchIssue]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      setSubmitting(true);
      await addComment(id, commentText);
      setCommentText("");
      toast.success("Comment added");
      await fetchIssue();
    } catch {
      toast.error("Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    try {
      const newStatus = issue.status === "open" ? "closed" : "open";
      await updateIssue(id, { status: newStatus });
      setIssue({ ...issue, status: newStatus });
      toast.success(`Issue ${newStatus}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleAddLabel = async (e) => {
    e.preventDefault();
    if (!labelInput.trim()) return;
    try {
      const res = await toggleLabel(id, labelInput);
      const unwrapped = res.data.data || res.data;
      setIssue(unwrapped.issue);
      setLabelInput("");
    } catch {
      toast.error("Failed to update label");
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="issue-loading"><LoadingSpinner /></div>
    </>
  );

  if (!issue) return (
    <>
      <Navbar />
      <div className="empty-state-container">
        <h1>404</h1>
        <p>This issue doesn't exist or has been deleted.</p>
        <button className="btn-primary" onClick={() => navigate("/")}>Go Home</button>
      </div>
    </>
  );

  return (
    <>
      <Navbar />
      <div className="issue-detail-container">
        <div className="issue-header">
          <h1>{issue.title} <span className="issue-number">#{issue._id?.slice(-4)}</span></h1>
          <div className="issue-meta">
            <span className={`status-badge ${issue.status}`}>
              {issue.status === "open" ? "🟢 Open" : "🔴 Closed"}
            </span>
            <span>{(issue.reporter || issue.creator)?.username} opened this on {new Date(issue.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="issue-content-layout">
          <div className="issue-main">
            <div className="comment-card original-post">
              <div className="comment-header"><strong>{(issue.reporter || issue.creator)?.username}</strong> commented</div>
              <div className="comment-body">{issue.description}</div>
            </div>

            {comments.map((comment, i) => (
              <div key={i} className="comment-card">
                <div className="comment-header"><strong>{comment.author?.username || "User"}</strong> commented</div>
                <div className="comment-body">{comment.message}</div>
              </div>
            ))}

            <div className="add-comment-section">
              <form onSubmit={handleAddComment}>
                <textarea
                  placeholder="Leave a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows="4"
                />
                <div className="comment-actions">
                  <button type="button" className="btn-secondary" onClick={handleToggleStatus}>
                    {issue.status === "open" ? "Close issue" : "Reopen issue"}
                  </button>
                  <button type="submit" className="btn-primary" disabled={!commentText.trim() || submitting}>
                    {submitting ? "Posting..." : "Comment"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="issue-sidebar">
            <div className="sidebar-section">
              <h4>Labels</h4>
              <div className="labels-list">
                {issue.labels?.length > 0
                  ? issue.labels.map((label, i) => <span key={i} className="label-badge">{label?.name || label}</span>)
                  : <span className="labels-empty">None yet</span>
                }
              </div>
              {((issue.reporter || issue.creator)?._id === userId || issue.reporter === userId) && (
                <form onSubmit={handleAddLabel} className="add-label-form">
                  <input type="text" placeholder="Add label..." value={labelInput} onChange={(e) => setLabelInput(e.target.value)} />
                  <button type="submit">Add</button>
                </form>
              )}
            </div>
            <div className="sidebar-section">
              <h4>Repository</h4>
              <p className="repo-link"
                onClick={() => navigate(`/repo/${issue.repository?._id}`)}>
                {issue.repository?.name || "View repository"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default IssueDetail;
