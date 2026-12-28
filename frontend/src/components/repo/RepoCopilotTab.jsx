import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import apiClient from '../../api/apiClient';
import '../../styles/copilot.css';
import ArchitectureReviewPanel from './ArchitectureReviewPanel';

const QUICK_ACTIONS = [
  { label: '📖 Explain Repo', prompt: 'Explain this repository in detail. What does it do, how is it structured, and what technologies does it use?' },
  { label: '🏗️ Architecture', prompt: 'Explain the complete architecture of this repository. Reference specific folders, files, and patterns.' },
  { label: '📁 Folder Structure', prompt: 'Explain the folder structure of this repository and what each directory contains.' },
  { label: '🔧 Backend', prompt: 'Explain the backend architecture. What controllers, services, routes, and models exist?' },
  { label: '🎨 Frontend', prompt: 'Explain the frontend architecture. What components, pages, and state management patterns are used?' },
  { label: '🗄️ Database', prompt: 'Explain the database design. What models/schemas exist and how do they relate to each other?' },
  { label: '🔐 Auth Flow', prompt: 'Explain the authentication and authorization flow in this repository.' },
  { label: '📝 Generate README', prompt: 'Generate a professional README.md for this repository based on the actual code and structure.' },
  { label: '📚 API Docs', prompt: 'Generate API documentation for all the endpoints in this repository.' },
  { label: '🚀 Deploy Guide', prompt: 'Generate a deployment guide for this project based on the actual configuration.' },
  { label: '👋 Onboarding', prompt: 'Generate a developer onboarding guide for a new team member joining this project.' },
  { label: '💡 Improvements', prompt: 'Suggest concrete improvements for this repository. Reference specific files and code patterns.' },
  { label: '🔄 Duplicated Logic', prompt: 'Find duplicated logic and code across the repository. Reference specific files and functions.' },
  { label: '⚡ Performance', prompt: 'Find performance bottlenecks in this codebase. Reference specific files.' },
  { label: '🐛 Code Quality', prompt: 'Review the overall code quality. What are the main issues and how can they be fixed?' },
  { label: '📊 Complexity', prompt: 'Estimate the complexity of this project. How many modules, LOC estimates, and architectural complexity.' },
  { label: '📋 Release Notes', prompt: 'Generate release notes based on recent commits and merged pull requests.' },
  { label: '🗺️ Roadmap', prompt: 'Based on the open issues and current state, suggest a project roadmap.' },
  { label: '🧪 Testing Strategy', prompt: 'Generate a testing strategy for this project. What should be unit tested, integration tested, and e2e tested?' },
  { label: '✅ Production Checklist', prompt: 'Generate a production readiness checklist for this project.' },
];

const RepoCopilotTab = () => {
  const { id: repositoryId } = useParams();

  // Conversation management
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your AI Copilot for this repository. I can see all your files, commits, issues, PRs, and deployments. Ask me anything!' }
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showArchitecturePanel, setShowArchitecturePanel] = useState(false);

  // Chat
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  // Load conversations list
  const loadConversations = useCallback(async () => {
    try {
      const res = await apiClient.get(`/api/ai/conversations/${repositoryId}`);
      setConversations(res.data.conversations || []);
    } catch (e) {
      console.error("Failed to load conversations", e);
    }
  }, [repositoryId]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  // Load a specific conversation
  const loadConversation = async (convId) => {
    try {
      const res = await apiClient.get(`/api/ai/conversations/detail/${convId}`);
      const conv = res.data.conversation;
      setActiveConversationId(conv._id);
      // Filter out system messages for display
      setMessages(conv.messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content })));
    } catch {
      toast.error("Failed to load conversation");
    }
  };

  // Create new conversation
  const handleNewConversation = () => {
    setActiveConversationId(null);
    setMessages([{ role: 'assistant', content: 'Hello! I\'m your AI Copilot. Ask me anything about this repository!' }]);
  };

  // Rename conversation
  const handleRename = async (convId) => {
    const newTitle = prompt("Enter new title:");
    if (!newTitle) return;
    try {
      await apiClient.patch(`/api/ai/conversations/${convId}/rename`, { title: newTitle });
      loadConversations();
      toast.success("Renamed");
    } catch {
      toast.error("Failed to rename");
    }
  };

  // Pin/unpin
  const handlePin = async (convId) => {
    try {
      await apiClient.patch(`/api/ai/conversations/${convId}/pin`);
      loadConversations();
    } catch {
      toast.error("Failed to pin");
    }
  };

  // Delete
  const handleDeleteConv = async (convId) => {
    if (!window.confirm("Delete this conversation?")) return;
    try {
      await apiClient.delete(`/api/ai/conversations/${convId}`);
      if (activeConversationId === convId) handleNewConversation();
      loadConversations();
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  // Search
  const handleSearch = async () => {
    if (!searchQuery.trim()) { loadConversations(); return; }
    try {
      const res = await apiClient.get(`/api/ai/conversations/${repositoryId}/search?q=${encodeURIComponent(searchQuery)}`);
      setConversations(res.data.conversations || []);
    } catch (e) {
      console.error("Search failed", e);
    }
  };

  // Copy message
  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard");
  };

  // Export conversation as markdown
  const handleExport = () => {
    const md = messages.map(m => `### ${m.role === 'user' ? 'You' : 'AI Copilot'}\n\n${m.content}`).join('\n\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'copilot-conversation.md';
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported!");
  };

  // Send message (streaming)
  const handleSend = async (text) => {
    const msgText = text || inputValue;
    if (!msgText.trim()) return;

    const userMsg = { role: 'user', content: msgText };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
      const response = await fetch(`${baseURL}/api/ai/repository/chat/${repositoryId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: msgText,
          conversationId: activeConversationId
        })
      });

      if (!response.ok) throw new Error("Failed to connect to AI Stream");

      setLoading(false);
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6);
              if (dataStr === '[DONE]') { done = true; break; }
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.error) throw new Error(parsed.error);
                if (parsed.text) {
                  setMessages(prev => {
                    const newMsgs = [...prev];
                    newMsgs[newMsgs.length - 1] = {
                      ...newMsgs[newMsgs.length - 1],
                      content: newMsgs[newMsgs.length - 1].content + parsed.text
                    };
                    return newMsgs;
                  });
                }
              } catch { /* ignore */ }
            }
          }
        }
      }

      // Refresh conversation list after sending
      loadConversations();
    } catch (error) {
      console.error("AI Request Failed", error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}`
      }]);
      setLoading(false);
    }
  };

  // Regenerate last AI answer
  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMsg) return;
    // Remove last assistant message
    setMessages(prev => {
      const newMsgs = [...prev];
      if (newMsgs[newMsgs.length - 1].role === 'assistant') newMsgs.pop();
      return newMsgs;
    });
    handleSend(lastUserMsg.content);
  };

  const filteredConversations = conversations;

  return (
    <div className="copilot-layout">
      {/* ─── Sidebar ─── */}
      <div className={`copilot-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h3>💬 Conversations</h3>
          <button className="sidebar-new-btn" onClick={handleNewConversation} title="New Conversation">＋</button>
        </div>

        <div className="sidebar-search">
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
        </div>

        <div className="sidebar-list">
          {filteredConversations.map(conv => (
            <div
              key={conv._id}
              className={`sidebar-item ${activeConversationId === conv._id ? 'active' : ''}`}
              onClick={() => loadConversation(conv._id)}
            >
              <div className="sidebar-item-title">
                {conv.pinned && <span className="pin-icon">📌</span>}
                {conv.title}
              </div>
              <div className="sidebar-item-actions">
                <button onClick={(e) => { e.stopPropagation(); handlePin(conv._id); }} title="Pin">📌</button>
                <button onClick={(e) => { e.stopPropagation(); handleRename(conv._id); }} title="Rename">✏️</button>
                <button onClick={(e) => { e.stopPropagation(); handleDeleteConv(conv._id); }} title="Delete">🗑️</button>
              </div>
            </div>
          ))}
          {filteredConversations.length === 0 && (
            <div className="sidebar-empty">No conversations yet</div>
          )}
        </div>
      </div>

      {/* ─── Main Chat ─── */}
      <div className="copilot-main">
        <div className="copilot-toolbar">
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '◀' : '▶'} 
          </button>
          <h2>🤖 Repository Copilot</h2>
          <div className="toolbar-actions">
            <button onClick={() => setShowArchitecturePanel(true)} title="Analyze Architecture" className="toolbar-btn">🏗️ Architecture</button>
            <button onClick={handleExport} title="Export Markdown" className="toolbar-btn">📥 Export</button>
            {messages.length > 2 && (
              <button onClick={handleRegenerate} title="Regenerate" className="toolbar-btn">🔄 Regenerate</button>
            )}
          </div>
        </div>

        {showArchitecturePanel ? (
          <ArchitectureReviewPanel 
            repoId={repositoryId} 
            isOwner={true} 
            onClose={() => setShowArchitecturePanel(false)} 
          />
        ) : (
          <>
            <div className="copilot-messages-container">
              <div className="copilot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role}`}>
                <div className={`chat-avatar ${msg.role}-avatar`}>
                  {msg.role === 'user' ? '👤' : '🤖'}
                </div>
                <div className="chat-content">
                  <div className="chat-bubble markdown-body">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  {msg.role === 'assistant' && msg.content && (
                    <div className="chat-actions">
                      <button onClick={() => handleCopy(msg.content)} title="Copy">📋 Copy</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="chat-message assistant">
                <div className="chat-avatar assistant-avatar">🤖</div>
                <div className="chat-content">
                  <div className="chat-bubble typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="copilot-quick-actions">
          {QUICK_ACTIONS.map((action, i) => (
            <button key={i} className="quick-action-pill" onClick={() => handleSend(action.prompt)}>
              {action.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="copilot-input-area">
          <input
            type="text"
            className="copilot-input"
            placeholder="Ask about architecture, code, issues, PRs, deployments..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={loading}
          />
          <button
            className="copilot-send-btn"
            onClick={() => handleSend()}
            disabled={loading || !inputValue.trim()}
          >
            Send ↗
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default RepoCopilotTab;
