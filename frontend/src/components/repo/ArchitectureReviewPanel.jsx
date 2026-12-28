import React, { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import toast from "react-hot-toast";
import { getArchitectureReport, analyzeArchitecture } from "../../api/architectureReview.api";
import socket from "../../api/websocket.api";

const ArchitectureReviewPanel = ({ repoId, isOwner, onClose }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getArchitectureReport(repoId);
      if (data.success && data.report) {
        setReport(data.report);
      } else {
        setReport(null);
      }
    } catch (error) {
      console.error("Failed to load architecture report", error);
      toast.error("Could not load architecture report.");
    } finally {
      setLoading(false);
    }
  }, [repoId]);

  useEffect(() => {
    loadReport();

    const onStarted = () => {
      setAnalyzing(true);
      toast.loading("AI is analyzing repository architecture...", { id: "arch-analysis" });
    };
    const onCompleted = () => {
      setAnalyzing(false);
      toast.success("Architecture analysis complete!", { id: "arch-analysis" });
      loadReport();
    };

    socket.on("architecture-analysis-started", onStarted);
    socket.on("architecture-analysis-completed", onCompleted);

    return () => {
      socket.off("architecture-analysis-started", onStarted);
      socket.off("architecture-analysis-completed", onCompleted);
    };
  }, [loadReport]);

  const handleAnalyze = async () => {
    if (!isOwner) {
      toast.error("Only the repository owner can run architecture analysis.");
      return;
    }
    setAnalyzing(true);
    toast.loading("AI is analyzing repository architecture...", { id: "arch-analysis" });
    try {
      await analyzeArchitecture(repoId);
      toast.success("Architecture analysis complete!", { id: "arch-analysis" });
      await loadReport();
    } catch (error) {
      console.error("Analysis failed", error);
      toast.error("Architecture analysis failed.", { id: "arch-analysis" });
    } finally {
      setAnalyzing(false);
    }
  };

  const getColorClass = (score) => {
    if (score >= 80) return "score-high";
    if (score >= 50) return "score-medium";
    return "score-low";
  };

  return (
    <div className="architecture-panel">
      <div className="architecture-header">
        <h2>🏗️ Architecture Review</h2>
        <div className="architecture-actions">
          {isOwner && (
            <button 
              className="repo-action-btn" 
              onClick={handleAnalyze} 
              disabled={analyzing}
            >
              {analyzing ? "Analyzing..." : "🔍 Run New Analysis"}
            </button>
          )}
          <button className="architecture-close-btn" onClick={onClose}>✕</button>
        </div>
      </div>

      <div className="architecture-content">
        {loading && !report ? (
          <div className="architecture-empty">
            <p>Loading architecture data...</p>
          </div>
        ) : !report ? (
          <div className="architecture-empty">
            <div className="empty-state-icon">🏗️</div>
            <h3>No Architecture Data Available</h3>
            <p>Run an AI analysis to evaluate your repository's structure, tech debt, and scalability.</p>
            {isOwner && (
              <button 
                className="repo-action-btn primary" 
                onClick={handleAnalyze} 
                disabled={analyzing}
                style={{ marginTop: "16px" }}
              >
                {analyzing ? "Analyzing..." : "Analyze Architecture Now"}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="architecture-overall-health">
              <div className="health-badge">
                <span className="health-label">Overall Health</span>
                <span className={`health-score ${getColorClass(report.overallHealthScore)}`}>
                  {report.overallHealthScore} / 100
                </span>
              </div>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-header">Scalability</div>
                <div className={`metric-score ${getColorClass(report.scalabilityScore)}`}>{report.scalabilityScore}</div>
              </div>
              <div className="metric-card">
                <div className="metric-header">Maintainability</div>
                <div className={`metric-score ${getColorClass(report.maintainabilityScore)}`}>{report.maintainabilityScore}</div>
              </div>
              <div className="metric-card">
                <div className="metric-header">Modularity</div>
                <div className={`metric-score ${getColorClass(report.modularityScore)}`}>{report.modularityScore}</div>
              </div>
              <div className="metric-card">
                <div className="metric-header">Technical Debt</div>
                <div className={`metric-score ${getColorClass(report.technicalDebtScore)}`}>{report.technicalDebtScore}</div>
              </div>
            </div>

            <div className="architecture-details">
              <div className="architecture-section">
                <h3>Executive Summary</h3>
                <div className="markdown-body">
                  <ReactMarkdown>{report.summary}</ReactMarkdown>
                </div>
              </div>
              
              <div className="architecture-section">
                <h3>Actionable Recommendations</h3>
                <div className="markdown-body">
                  <ReactMarkdown>{report.recommendations}</ReactMarkdown>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ArchitectureReviewPanel;
