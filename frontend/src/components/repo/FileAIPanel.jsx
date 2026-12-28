import React, { useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import apiClient from '../../api/apiClient';
import '../../styles/fileai.css';

const AI_ACTIONS = [
  { group: 'Understand', actions: [
    { key: 'explain', label: '📖 Explain', icon: '📖' },
    { key: 'review', label: '🔍 Review', icon: '🔍' },
  ]},
  { group: 'Generate', actions: [
    { key: 'test', label: '🧪 Tests', icon: '🧪' },
    { key: 'document', label: '📝 Docs', icon: '📝' },
    { key: 'types', label: '🏷️ Types', icon: '🏷️' },
  ]},
  { group: 'Improve', actions: [
    { key: 'refactor', label: '🛠 Refactor', icon: '🛠' },
    { key: 'optimize', label: '🚀 Optimize', icon: '🚀' },
    { key: 'secure', label: '🔒 Secure', icon: '🔒' },
    { key: 'fix', label: '🔧 Fix Bugs', icon: '🔧' },
  ]},
];

const FileAIPanel = ({ selectedFile, selectedFileContent, setSelectedFileContent, isOwner }) => {
  const { id: repositoryId } = useParams();

  // Mode
  const [mode, setMode] = useState('suggest'); // 'suggest' | 'agent'
  const [activeTab, setActiveTab] = useState('assistant'); // 'assistant' | 'bugs' | 'security'

  // AI state
  const [loading, setLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [promptHistory, setPromptHistory] = useState([]);

  // Results
  const [explanation, setExplanation] = useState('');
  const [changes, setChanges] = useState([]);
  const [fullCode, setFullCode] = useState('');
  const [answer, setAnswer] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  // Bug detector
  const [bugResults, setBugResults] = useState(null);
  const [bugLoading, setBugLoading] = useState(false);

  // Security scanner
  const [securityResults, setSecurityResults] = useState(null);
  const [securityLoading, setSecurityLoading] = useState(false);

  // Undo stack (Agent mode)
  const [undoStack, setUndoStack] = useState([]);

  // Clear all results
  const clearResults = () => {
    setExplanation('');
    setChanges([]);
    setFullCode('');
    setAnswer('');
    setGeneratedCode('');
  };

  // Handle AI action
  const handleAction = useCallback(async (action) => {
    if (!selectedFile || !selectedFileContent) {
      toast.error("No file selected");
      return;
    }

    const promptText = action === 'custom' ? customPrompt : '';
    if (action === 'custom' && !promptText.trim()) {
      toast.error("Enter a prompt first");
      return;
    }

    setLoading(true);
    clearResults();

    // Save to prompt history
    if (promptText) {
      setPromptHistory(prev => [promptText, ...prev.filter(p => p !== promptText)].slice(0, 10));
    }

    try {
      const response = await apiClient.post("/api/ai/analyze-file", {
        action: action === 'custom' ? undefined : action,
        fileName: selectedFile.path,
        fileContent: selectedFileContent,
        customPrompt: promptText,
        mode,
        repositoryId,
      });

      const data = response.data;

      if (mode === 'suggest' && data.mode === 'suggest') {
        setExplanation(data.explanation || '');
        setChanges(data.changes || []);
      } else if (mode === 'agent' && data.mode === 'agent') {
        setExplanation(data.explanation || '');
        setFullCode(data.fullCode || '');
      } else {
        // Fallback / analyze mode
        setAnswer(data.answer || '');
        setGeneratedCode(data.generatedCode || '');
      }

      setCustomPrompt('');
      toast.success("AI Analysis Complete!");
    } catch (error) {
      toast.error(error.response?.data?.message || "AI Analysis Failed");
    } finally {
      setLoading(false);
    }
  }, [selectedFile, selectedFileContent, customPrompt, mode, repositoryId]);

  // Accept single change (suggest mode)
  const acceptChange = (change, index) => {
    if (!isOwner) return;
    const lines = selectedFileContent.split('\n');
    if (change.type === 'modify' || change.type === 'remove') {
      const start = Math.max(0, change.lineStart - 1);
      const end = Math.min(lines.length, change.lineEnd);
      const replacement = change.type === 'remove' ? [] : change.replacement.split('\n');
      lines.splice(start, end - start, ...replacement);
    } else if (change.type === 'add') {
      const insertAt = Math.max(0, change.lineStart - 1);
      lines.splice(insertAt, 0, ...change.replacement.split('\n'));
    }
    setUndoStack(prev => [...prev, selectedFileContent]);
    setSelectedFileContent(lines.join('\n'));
    setChanges(prev => prev.filter((_, i) => i !== index));
    toast.success("Change applied!");
  };

  // Accept all changes
  const acceptAllChanges = () => {
    if (!isOwner || changes.length === 0) return;
    setUndoStack(prev => [...prev, selectedFileContent]);
    // Apply changes bottom-to-top to preserve line numbers
    const sorted = [...changes].sort((a, b) => b.lineStart - a.lineStart);
    let lines = selectedFileContent.split('\n');
    for (const change of sorted) {
      const start = Math.max(0, change.lineStart - 1);
      const end = Math.min(lines.length, change.lineEnd);
      if (change.type === 'remove') {
        lines.splice(start, end - start);
      } else {
        const replacement = change.replacement.split('\n');
        lines.splice(start, end - start, ...replacement);
      }
    }
    setSelectedFileContent(lines.join('\n'));
    setChanges([]);
    toast.success("All changes applied!");
  };

  // Apply full code (agent mode)
  const applyFullCode = () => {
    if (!isOwner || !fullCode) return;
    setUndoStack(prev => [...prev, selectedFileContent]);
    setSelectedFileContent(fullCode);
    setFullCode('');
    toast.success("AI Code Applied! Click 'Save File' to commit.");
  };

  // Apply generated code (analyze mode)
  const applyGeneratedCode = () => {
    if (!isOwner || !generatedCode) return;
    setUndoStack(prev => [...prev, selectedFileContent]);
    setSelectedFileContent(generatedCode);
    setGeneratedCode('');
    toast.success("AI Code Applied!");
  };

  // Undo
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(s => s.slice(0, -1));
    setSelectedFileContent(prev);
    toast.success("Undone!");
  };

  // Bug detection
  const runBugDetection = async () => {
    if (!selectedFile || !selectedFileContent) return;
    setBugLoading(true);
    setBugResults(null);
    try {
      const res = await apiClient.post("/api/ai/scan-file-bugs", {
        fileName: selectedFile.path,
        fileContent: selectedFileContent,
        repositoryId,
      });
      setBugResults(res.data);
      toast.success("Bug scan complete!");
    } catch {
      toast.error("Bug scan failed");
    } finally {
      setBugLoading(false);
    }
  };

  // Security scan
  const runSecurityScan = async () => {
    if (!selectedFile || !selectedFileContent) return;
    setSecurityLoading(true);
    setSecurityResults(null);
    try {
      const res = await apiClient.post("/api/ai/scan-file-security", {
        fileName: selectedFile.path,
        fileContent: selectedFileContent,
        repositoryId,
      });
      setSecurityResults(res.data);
      toast.success("Security scan complete!");
    } catch {
      toast.error("Security scan failed");
    } finally {
      setSecurityLoading(false);
    }
  };

  const getSeverityClass = (severity) => {
    switch (severity) {
      case 'critical': return 'severity-critical';
      case 'high': return 'severity-high';
      case 'medium': return 'severity-medium';
      case 'low': return 'severity-low';
      default: return 'severity-low';
    }
  };

  const hasResults = explanation || changes.length > 0 || fullCode || answer || generatedCode;

  return (
    <div className="fileai-panel">
      {/* Header with mode toggle */}
      <div className="fileai-header">
        <div className="fileai-tabs">
          <button className={`fileai-tab ${activeTab === 'assistant' ? 'active' : ''}`} onClick={() => setActiveTab('assistant')}>
            🤖 AI Assistant
          </button>
          <button className={`fileai-tab ${activeTab === 'bugs' ? 'active' : ''}`} onClick={() => setActiveTab('bugs')}>
            🐛 Bug Detector
          </button>
          <button className={`fileai-tab ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>
            🔒 Security Scanner
          </button>
        </div>

        {activeTab === 'assistant' && (
          <div className="fileai-mode-toggle">
            <button className={`mode-btn ${mode === 'suggest' ? 'active' : ''}`} onClick={() => setMode('suggest')}>
              💡 Suggest Mode
            </button>
            <button className={`mode-btn ${mode === 'agent' ? 'active' : ''}`} onClick={() => setMode('agent')}>
              ⚡ Agent Mode
            </button>
            {undoStack.length > 0 && (
              <button className="undo-btn" onClick={handleUndo}>
                ↩ Undo ({undoStack.length})
              </button>
            )}
          </div>
        )}
      </div>

      {/* ─── ASSISTANT TAB ─── */}
      {activeTab === 'assistant' && (
        <>
          {/* Custom prompt */}
          <div className="fileai-prompt-area">
            <input
              className="fileai-prompt-input"
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAction('custom')}
              placeholder={mode === 'agent' ? "Tell AI what to do (it will edit the file)..." : "Ask AI about this file..."}
              disabled={loading}
            />
            <button className="fileai-send-btn" onClick={() => handleAction('custom')} disabled={loading || !customPrompt.trim()}>
              {loading ? '...' : '🧠 Ask AI'}
            </button>
          </div>

          {/* Prompt history */}
          {promptHistory.length > 0 && (
            <div className="fileai-history">
              {promptHistory.slice(0, 3).map((p, i) => (
                <button key={i} className="history-pill" onClick={() => { setCustomPrompt(p); }}>
                  {p.substring(0, 40)}{p.length > 40 ? '...' : ''}
                </button>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div className="fileai-actions">
            {AI_ACTIONS.map(group => (
              <div key={group.group} className="action-group">
                <span className="action-group-label">{group.group}</span>
                {group.actions.map(action => (
                  <button key={action.key} className="fileai-action-btn" onClick={() => handleAction(action.key)} disabled={loading}>
                    {action.label}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div className="fileai-loading">
              <div className="fileai-spinner"></div>
              <p>AI is analyzing <strong>{selectedFile?.path}</strong>...</p>
            </div>
          )}

          {/* Results */}
          {hasResults && !loading && (
            <div className="fileai-results">
              <div className="fileai-results-header">
                <h3>AI Output</h3>
                <button className="close-btn" onClick={clearResults}>✕ Close</button>
              </div>

              {/* Explanation */}
              {(explanation || answer) && (
                <div className="fileai-explanation markdown-body">
                  <ReactMarkdown>{explanation || answer}</ReactMarkdown>
                </div>
              )}

              {/* Suggest Mode – Diff Viewer */}
              {mode === 'suggest' && changes.length > 0 && (
                <div className="fileai-diff">
                  <div className="diff-header">
                    <h4>Suggested Changes ({changes.length})</h4>
                    {isOwner && (
                      <button className="accept-all-btn" onClick={acceptAllChanges}>✅ Accept All</button>
                    )}
                  </div>
                  {changes.map((change, i) => (
                    <div key={i} className={`diff-change diff-${change.type}`}>
                      <div className="diff-change-header">
                        <span className={`diff-badge diff-badge-${change.type}`}>{change.type.toUpperCase()}</span>
                        <span className="diff-lines">Lines {change.lineStart}–{change.lineEnd}</span>
                        <span className="diff-reason">{change.reason}</span>
                        {isOwner && (
                          <div className="diff-actions">
                            <button className="diff-accept" onClick={() => acceptChange(change, i)}>✅ Accept</button>
                            <button className="diff-reject" onClick={() => setChanges(prev => prev.filter((_, idx) => idx !== i))}>❌ Reject</button>
                          </div>
                        )}
                      </div>
                      {change.original && (
                        <pre className="diff-code diff-remove-code">
                          {change.original.split('\n').map((line, li) => (
                            <div key={li} className="diff-line-remove">- {line}</div>
                          ))}
                        </pre>
                      )}
                      {change.replacement && (
                        <pre className="diff-code diff-add-code">
                          {change.replacement.split('\n').map((line, li) => (
                            <div key={li} className="diff-line-add">+ {line}</div>
                          ))}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Agent Mode – Apply Full Code */}
              {mode === 'agent' && fullCode && isOwner && (
                <div className="fileai-agent-apply">
                  <button className="apply-code-btn" onClick={applyFullCode}>
                    ⚡ Apply All Changes to Editor
                  </button>
                  <p className="apply-note">This will replace the entire file content. You can undo.</p>
                </div>
              )}

              {/* Analyze Mode – Apply Generated Code */}
              {generatedCode && isOwner && (
                <div className="fileai-agent-apply">
                  <button className="apply-code-btn" onClick={applyGeneratedCode}>
                    ✨ Apply Code to Editor
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ─── BUG DETECTOR TAB ─── */}
      {activeTab === 'bugs' && (
        <div className="fileai-scanner">
          <button className="scanner-run-btn" onClick={runBugDetection} disabled={bugLoading}>
            {bugLoading ? '🔄 Scanning...' : '🐛 Run Bug Detection'}
          </button>

          {bugResults && (
            <div className="scanner-results">
              <div className="score-badge">
                <span className="score-label">Health Score</span>
                <span className={`score-value ${bugResults.healthScore >= 70 ? 'score-good' : bugResults.healthScore >= 40 ? 'score-warn' : 'score-bad'}`}>
                  {bugResults.healthScore}/100
                </span>
              </div>

              {bugResults.issues?.length > 0 ? (
                <div className="scanner-issues">
                  {bugResults.issues.map((issue, i) => (
                    <div key={i} className={`scanner-issue ${getSeverityClass(issue.severity)}`}>
                      <div className="issue-header">
                        <span className={`severity-badge ${getSeverityClass(issue.severity)}`}>{issue.severity}</span>
                        <span className="issue-category">{issue.category}</span>
                        <span className="issue-line">Line {issue.line}</span>
                        {issue.confidence && <span className="issue-confidence">{issue.confidence}% confident</span>}
                      </div>
                      <h4 className="issue-title">{issue.title}</h4>
                      <p className="issue-explanation">{issue.explanation}</p>
                      {issue.suggestedFix && (
                        <pre className="issue-fix"><code>{issue.suggestedFix}</code></pre>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-issues">✅ No issues detected!</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── SECURITY SCANNER TAB ─── */}
      {activeTab === 'security' && (
        <div className="fileai-scanner">
          <button className="scanner-run-btn" onClick={runSecurityScan} disabled={securityLoading}>
            {securityLoading ? '🔄 Scanning...' : '🔒 Run Security Scan'}
          </button>

          {securityResults && (
            <div className="scanner-results">
              <div className="score-badge">
                <span className="score-label">Security Score</span>
                <span className={`score-value ${securityResults.securityScore >= 70 ? 'score-good' : securityResults.securityScore >= 40 ? 'score-warn' : 'score-bad'}`}>
                  {securityResults.securityScore}/100
                </span>
              </div>

              {securityResults.vulnerabilities?.length > 0 ? (
                <div className="scanner-issues">
                  {securityResults.vulnerabilities.map((vuln, i) => (
                    <div key={i} className={`scanner-issue ${getSeverityClass(vuln.severity)}`}>
                      <div className="issue-header">
                        <span className={`severity-badge ${getSeverityClass(vuln.severity)}`}>{vuln.severity}</span>
                        <span className="issue-category">{vuln.category}</span>
                        <span className="issue-line">Line {vuln.line}</span>
                      </div>
                      <h4 className="issue-title">{vuln.title}</h4>
                      <p className="issue-explanation">{vuln.description}</p>
                      {vuln.risk && <p className="issue-risk"><strong>Risk:</strong> {vuln.risk}</p>}
                      {vuln.remediation && <p className="issue-remediation"><strong>Fix:</strong> {vuln.remediation}</p>}
                      {vuln.secureCode && (
                        <pre className="issue-fix"><code>{vuln.secureCode}</code></pre>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-issues">✅ No vulnerabilities detected!</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileAIPanel;
