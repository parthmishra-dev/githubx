import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  GitPullRequestIcon,
  GitMergeIcon,
  GitCommitIcon,
  CheckCircleIcon,
  XCircleIcon,
  CommentDiscussionIcon,
  FileDiffIcon,
  ArrowRightIcon,
  ClockIcon,
  EyeIcon,
  PlayIcon,
  CheckIcon
} from "@primer/octicons-react";
import Navbar from "../common/Navbar";
import LoadingSpinner from "../common/LoadingSpinner";
import {
  getPullRequestById,
  addPRComment,
  submitReview,
  mergePullRequest,
  closePullRequest,
  reopenPullRequest,
  getPullRequestDiff
} from "../../api/pullRequest.api";
import "../../styles/pullRequest.css";

const PullRequestDetails = () => {
  const { repoId, id } = useParams();
  const navigate = useNavigate();

  const [pr, setPr] = useState(null);
  const [diffs, setDiffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [activeTab, setActiveTab] = useState("conversation");

  const fetchPR = useCallback(async () => {
    try {
      const res = await getPullRequestById(id);
      const payload = res.data?.data || res.data;
      setPr(payload.pullRequest || payload);
      
      try {
        const diffRes = await getPullRequestDiff(id);
        const diffPayload = diffRes.data?.data || diffRes.data;
        setDiffs(diffPayload.diffs || diffPayload || []);
      } catch (e) {
        console.error("Failed to load diffs", e);
      }
    } catch {
      toast.error("Failed to load pull request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPR();
  }, [fetchPR]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      setSubmitting(true);
      await addPRComment(id, commentText);
      setCommentText("");
      toast.success("Comment added");
      await fetchPR();
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.response?.data?.message || "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (actionFn, actionName) => {
    try {
      setActionLoading(actionName);
      await actionFn(id);
      toast.success(`Pull request ${actionName}d`);
      await fetchPR();
    } catch (error) {
      toast.error(error?.response?.data?.message || `Failed to ${actionName}`);
    } finally {
      setActionLoading("");
    }
  };

  const handleReview = async (decision) => {
    try {
      setActionLoading(decision.toLowerCase());
      await submitReview(id, decision, commentText);
      setCommentText("");
      toast.success(`Review submitted: ${decision}`);
      await fetchPR();
    } catch (error) {
      toast.error(error?.response?.data?.message || `Failed to submit review`);
    } finally {
      setActionLoading("");
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "OPEN": return <GitPullRequestIcon size={16} />;
      case "MERGED": return <GitMergeIcon size={16} />;
      case "CLOSED": return <XCircleIcon size={16} />;
      case "APPROVED": return <CheckCircleIcon size={16} />;
      default: return <GitPullRequestIcon size={16} />;
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="issue-loading"><LoadingSpinner /></div>
    </>
  );

  if (!pr) return (
    <>
      <Navbar />
      <div className="empty-state-container">
        <h1>404</h1>
        <p>This pull request doesn't exist or has been deleted.</p>
        <button className="btn-primary" onClick={() => navigate(`/repo/${repoId}`)}>Back to Repo</button>
      </div>
    </>
  );

  // Combine timeline, reviews, and comments safely
  const safeArray = (arr) => Array.isArray(arr) ? arr : [];
  
  const conversation = [
    ...safeArray(pr.timeline).map(e => ({ ...e, type: "timeline" })),
    ...safeArray(pr.reviews).map(r => ({ ...r, type: "review" })),
    ...safeArray(pr.comments).map(c => ({ ...c, type: "comment" }))
  ].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

  const safeDiffs = safeArray(diffs);
  const safeReviewers = safeArray(pr.reviewers);

  return (
    <>
      <Navbar />
      <div className="pr-detail-container">
        
        <span className="repo-link" onClick={() => navigate(`/repo/${repoId}`)}>
          ← Back to repository
        </span>

        {/* 1. RICH HEADER */}
        <div className="pr-detail-header">
          <div className="pr-header-top">
            <div className="pr-title-area">
              <h1>
                {pr.title || "Untitled Pull Request"} <span className="issue-number">#{String(pr._id || '').slice(-4)}</span>
              </h1>
              <div className="pr-header-meta">
                <span className={`pr-status-badge ${pr.status || 'OPEN'}`}>
                  {getStatusIcon(pr.status)} {pr.status || 'OPEN'}
                </span>
                <span>
                  <span className="author-name">{pr.author?.username || "Unknown"}</span> wants to merge changes from <strong>{pr.sourceBranch || 'unknown'}</strong> into <strong>{pr.targetBranch || 'unknown'}</strong>
                </span>
                <span><ClockIcon size={14} /> Created {pr.createdAt ? new Date(pr.createdAt).toLocaleDateString() : 'Unknown'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. OVERVIEW CARDS */}
        <div className="pr-overview-grid">
          <div className="pr-overview-card">
            <span className="pr-overview-value">{safeArray(pr.comments).length}</span>
            <span className="pr-overview-label"><CommentDiscussionIcon size={14}/> Comments</span>
          </div>
          <div className="pr-overview-card">
            <span className="pr-overview-value">{safeArray(pr.reviews).length}</span>
            <span className="pr-overview-label"><EyeIcon size={14}/> Reviews</span>
          </div>
          <div className="pr-overview-card">
            <span className="pr-overview-value">{safeDiffs.length}</span>
            <span className="pr-overview-label"><FileDiffIcon size={14}/> Files</span>
          </div>
          <div className="pr-overview-card">
            <span className="pr-overview-value">{safeArray(pr.reviews).filter(r => r?.decision === "APPROVED").length}</span>
            <span className="pr-overview-label"><CheckCircleIcon size={14}/> Approvals</span>
          </div>
        </div>

        {/* 3. BRANCH FLOW VISUALIZER */}
        <div className="pr-branch-flow">
          <div className="branch-node"><GitCommitIcon size={16}/> {pr.sourceBranch || 'unknown'}</div>
          <div className="branch-connector">
            <ArrowRightIcon size={24}/>
            <span style={{fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase'}}>Merge</span>
          </div>
          <div className="branch-node"><GitCommitIcon size={16}/> {pr.targetBranch || 'unknown'}</div>
        </div>

        {/* TABS */}
        <div className="pr-tabs">
          <button 
            className={`pr-tab ${activeTab === "conversation" ? "active" : ""}`}
            onClick={() => setActiveTab("conversation")}
          >
            <CommentDiscussionIcon size={16} /> Conversation
          </button>
          <button 
            className={`pr-tab ${activeTab === "files" ? "active" : ""}`}
            onClick={() => setActiveTab("files")}
          >
            <FileDiffIcon size={16} /> Files Changed ({safeDiffs.length})
          </button>
        </div>

        <div className="pr-main-layout">
          {/* LEFT COLUMN: Main Content */}
          <div className="pr-content-col">
            
            {activeTab === "conversation" && (
              <div className="pr-conversation-container">
                {/* Initial PR Description as the first comment card */}
                {pr.description && (
                  <div className="pr-comment-card">
                    <div className="pr-comment-header">
                      <div className="pr-comment-author">
                        <strong>{pr.author?.username || "Unknown"}</strong> commented
                      </div>
                      <span>{pr.createdAt ? new Date(pr.createdAt).toLocaleString() : ''}</span>
                    </div>
                    <div className="pr-comment-body">
                      <div className="markdown-body" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {String(pr.description)}
                      </div>
                    </div>
                  </div>
                )}

                {conversation.length === 0 && !pr.description ? (
                  <div className="pr-empty-state">
                    <CommentDiscussionIcon size={48} />
                    <p>No conversation yet.</p>
                  </div>
                ) : (
                  conversation.map((item, i) => {
                    if (!item) return null;
                    if (item.type === "timeline") {
                      return (
                        <div key={`timeline-${i}`} className="pr-timeline-item">
                          <div className="pr-timeline-icon system">
                            <PlayIcon size={14} />
                          </div>
                          <div className="pr-timeline-content pr-system-event">
                            <strong>{item.user?.username || "System"}</strong> {item.action ? String(item.action).replace("_", " ").toLowerCase() : "action"}
                            <span style={{color: "var(--text-muted)", marginLeft: "4px"}}>{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</span>
                          </div>
                        </div>
                      );
                    }
                    if (item.type === "review") {
                      const isApproved = item.decision === "APPROVED";
                      return (
                        <div key={`review-${i}`} className="pr-timeline-item">
                          <div className={`pr-timeline-icon review`}>
                            {isApproved ? <CheckIcon size={14} /> : <EyeIcon size={14} />}
                          </div>
                          <div className="pr-timeline-content">
                            <div className={`pr-comment-card review-${item.decision ? String(item.decision).toLowerCase() : "commented"}`}>
                              <div className="pr-comment-header">
                                <div className="pr-comment-author">
                                  <strong>{item.reviewer?.username || "Reviewer"}</strong>
                                  <span className="pr-review-badge">{item.decision ? String(item.decision).replace("_", " ") : "REVIEW"}</span>
                                </div>
                                <span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</span>
                              </div>
                              {item.comment && (
                                <div className="pr-comment-body">
                                  <div className="markdown-body" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                    {String(item.comment || "")}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    if (item.type === "comment") {
                      return (
                        <div key={`comment-${i}`} className="pr-timeline-item">
                          <div className="pr-timeline-icon comment">
                            <CommentDiscussionIcon size={14} />
                          </div>
                          <div className="pr-timeline-content">
                            <div className="pr-comment-card">
                              <div className="pr-comment-header">
                                <div className="pr-comment-author">
                                  <strong>{item.author?.username || "User"}</strong> commented
                                </div>
                                <span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</span>
                              </div>
                              <div className="pr-comment-body">
                                <div className="markdown-body" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                  {String(item.content || "")}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })
                )}

                {/* ADD COMMENT BOX */}
                <div className="pr-timeline-item">
                  <div className="pr-timeline-icon">
                    <CommentDiscussionIcon size={14} />
                  </div>
                  <div className="pr-timeline-content">
                    <div className="pr-add-comment-box">
                      <form onSubmit={handleAddComment}>
                        <textarea
                          placeholder="Leave a markdown comment..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                        />
                        <div className="pr-actions">
                          <button type="submit" className="pr-btn pr-btn-primary" disabled={!commentText.trim() || submitting}>
                            {submitting ? "Posting..." : "Comment"}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {activeTab === "files" && (
              <div className="pr-diff-layout">
                {/* Diff Sidebar */}
                <div className="pr-diff-sidebar">
                  <div className="pr-sidebar-title"><FileDiffIcon size={14} /> Files Changed</div>
                  <div className="pr-diff-file-list">
                    {safeDiffs.length > 0 ? safeDiffs.map((diff, i) => (
                      <div key={i} className="pr-file-item" onClick={() => {
                        document.getElementById(`file-${i}`)?.scrollIntoView({ behavior: 'smooth' });
                      }}>
                        {diff?.file ? String(diff.file).split('/').pop() : "unknown"}
                        <span style={{opacity: 0.5}}>{diff?.type ? String(diff.type).charAt(0).toUpperCase() : ""}</span>
                      </div>
                    )) : (
                      <div style={{color: "var(--text-muted)", fontSize: "13px"}}>No files</div>
                    )}
                  </div>
                </div>

                {/* Diff Content Area */}
                <div className="pr-diff-content-area">
                  {safeDiffs.length > 0 ? (
                    safeDiffs.map((diff, i) => (
                      <div key={i} id={`file-${i}`} className="pr-diff-file">
                        <div className="pr-diff-header">
                          <span>{diff?.file || "unknown"}</span>
                          <span className={`pr-diff-badge ${diff?.type || "unknown"}`}>{diff?.type || "unknown"}</span>
                        </div>
                        <pre className="pr-diff-content">
                          {String(diff?.patch || "").split('\n').map((line, idx) => {
                            let lineClass = "";
                            if (line.startsWith("+")) lineClass = "diff-addition";
                            else if (line.startsWith("-")) lineClass = "diff-deletion";
                            else if (line.startsWith("@@")) lineClass = "diff-hunk";
                            
                            return (
                              <div key={idx} className={`diff-line ${lineClass}`}>
                                {line}
                              </div>
                            );
                          })}
                        </pre>
                      </div>
                    ))
                  ) : (
                    <div className="pr-empty-state">
                      <FileDiffIcon size={48} />
                      <p>No files changed.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Sidebar (Only shown in conversation tab for cleaner layout, or both) */}
          <div className="pr-sidebar-col">
            
            {/* Reviewers */}
            <div className="pr-sidebar-widget">
              <div className="pr-sidebar-title"><EyeIcon size={14} /> Reviewers</div>
              {safeReviewers.length > 0 ? (
                <div className="pr-sidebar-list">
                  {safeReviewers.map((r, i) => (
                    <div key={i} className="pr-sidebar-item">
                      <div className="pr-sidebar-avatar">{r?.username ? String(r.username).charAt(0).toUpperCase() : "?"}</div>
                      {r?.username || "Unknown"}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{color: "var(--text-muted)", fontSize: "13px"}}>No reviewers assigned</div>
              )}
            </div>

            {/* Labels */}
            <div className="pr-sidebar-widget">
              <div className="pr-sidebar-title">Labels</div>
              <div className="pr-sidebar-labels">
                <span className="pr-label">enhancement</span>
                <span className="pr-label" style={{background: 'rgba(59,130,246,0.2)', color: '#93c5fd'}}>frontend</span>
              </div>
            </div>

            {/* Merge Control Panel */}
            <div className={`pr-merge-panel ${pr.mergeStatus === 'conflict' ? 'conflict' : ''}`}>
              <div className="pr-sidebar-title" style={{marginBottom: "4px"}}><GitMergeIcon size={14} /> Merge Status</div>
              {pr.mergeStatus && (
                <div className={`pr-merge-status ${pr.mergeStatus === "clean" ? "clean" : "conflict"}`}>
                  {pr.mergeStatus === "clean" ? <CheckCircleIcon size={16} /> : <XCircleIcon size={16} />}
                  {String(pr.mergeStatus).toUpperCase()}
                </div>
              )}
              
              <div style={{display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px'}}>
                {(pr.status === "OPEN" || pr.status === "CHANGES_REQUESTED") && (
                  <>
                    <button className="pr-btn pr-btn-primary" onClick={() => handleReview("APPROVED")} disabled={!!actionLoading}>
                      {actionLoading === "approved" ? "..." : "✓ Approve"}
                    </button>
                    <button className="pr-btn pr-btn-danger" onClick={() => handleReview("CHANGES_REQUESTED")} disabled={!!actionLoading}>
                      {actionLoading === "changes_requested" ? "..." : "✕ Request Changes"}
                    </button>
                  </>
                )}
                
                {(pr.status === "OPEN" || pr.status === "APPROVED") && pr.mergeStatus !== "conflict" && (
                  <button className="pr-btn pr-btn-primary" onClick={() => handleAction(mergePullRequest, "merge")} disabled={!!actionLoading} style={{background: 'var(--pr-merged-purple)'}}>
                    {actionLoading === "merge" ? "..." : "⛙ Merge PR"}
                  </button>
                )}

                {pr.status !== "CLOSED" && pr.status !== "MERGED" && (
                  <button className="pr-btn pr-btn-secondary" onClick={() => handleAction(closePullRequest, "close")} disabled={!!actionLoading}>
                    {actionLoading === "close" ? "..." : "Close PR"}
                  </button>
                )}

                {pr.status === "CLOSED" && (
                  <button className="pr-btn pr-btn-secondary" onClick={() => handleAction(reopenPullRequest, "reopen")} disabled={!!actionLoading}>
                    {actionLoading === "reopen" ? "..." : "Reopen PR"}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default PullRequestDetails;
