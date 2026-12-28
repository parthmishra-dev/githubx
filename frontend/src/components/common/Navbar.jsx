import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDebounce } from "../../hooks/useDebounce";
import { getNotifications, markNotificationsAsRead, markNotificationAsRead, markNotificationAsUnread, deleteNotification } from "../../api/notification.api";
import { globalSearch } from "../../api/search.api";
import { useThemeContext } from "../../context/ThemeContext";
import { io } from "socket.io-client";
import "../../styles/navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useThemeContext();

  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState({ users: [], repositories: [] });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const socketRef = useRef(null);

  const debouncedSearch = useDebounce(search, 300);

  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username") || "P";
  const token = localStorage.getItem("token");

  // SOCKET CONNECTION
  useEffect(() => {
    if (userId && token) {
      socketRef.current = io(import.meta.env.VITE_API_URL, {
        transports: ["websocket"],
        auth: { token }
      });

      socketRef.current.emit("joinRoom", userId);

      socketRef.current.on("notification:new", (notification) => {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);
      });

      return () => {
        if (socketRef.current) socketRef.current.disconnect();
      };
    }
  }, [userId, token]);

  // FETCH NOTIFICATIONS
  useEffect(() => {
    const fetchNotifications = async () => {
      if (token) {
        try {
          const res = await getNotifications();
          if (res.data.success) {
            const payload = res.data.data || res.data;
            const notifs = payload.notifications || [];
            setNotifications(notifs);
            setUnreadCount(notifs.filter(n => !n.read).length);
          }
        } catch (error) {
          console.error("Notif fetch failed:", error);
        }
      }
    };
    fetchNotifications();
  }, [token]);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!debouncedSearch.trim()) {
        setSearchResults({ users: [], repositories: [] });
        setIsDropdownOpen(false);
        return;
      }

      try {
        const res = await globalSearch(debouncedSearch);
        if (res.data.success) {
          const payload = res.data.data || res.data;
          setSearchResults({ users: payload.users || [], repositories: payload.repositories || [] });
          setIsDropdownOpen(true);
        }
      } catch (error) {
        console.error("Search failed:", error);
      }
    };

    fetchSearchResults();
  }, [debouncedSearch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      await markNotificationsAsRead();
      setUnreadCount(0);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error("Failed to mark as read", error);
    }
  };

  const handleToggleRead = async (e, notif) => {
    e.stopPropagation();
    try {
      if (notif.read) {
        await markNotificationAsUnread(notif._id);
        setUnreadCount(prev => prev + 1);
        setNotifications(notifications.map(n => n._id === notif._id ? { ...n, read: false } : n));
      } else {
        await markNotificationAsRead(notif._id);
        setUnreadCount(prev => Math.max(0, prev - 1));
        setNotifications(notifications.map(n => n._id === notif._id ? { ...n, read: true } : n));
      }
    } catch (error) {
      console.error("Toggle read failed", error);
    }
  };

  const handleDeleteNotif = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
      const notifToDelete = notifications.find(n => n._id === id);
      if (notifToDelete && !notifToDelete.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (error) {
      console.error("Delete notification failed", error);
    }
  };

  const logoutUser = () => {
    localStorage.clear();
    navigate("/auth");
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { to: "/", label: "Dashboard" },
    { to: "/create", label: "New Repo" },
    { to: "/issues", label: "Issues" },
    { to: "/projects", label: "Projects" },
    { to: "/orgs", label: "Organizations" },
    { to: "/teams", label: "Teams" },
    { to: "/monitoring", label: "Monitoring" },
    { to: "/finops", label: "FinOps" },
    { to: "/profile", label: "Profile" },
  ];

  return (
    <>
      <nav className="navbar">
        <div className="nav-left">
          <Link to="/" className="brand">
            <img
              src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
              alt="logo"
            />
            <span>GitHubX</span>
          </Link>

          <div className="search-container" ref={searchRef}>
            <form className="search-box" onSubmit={(e) => e.preventDefault()}>
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search users & repositories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => {
                  if (search.trim()) setIsDropdownOpen(true);
                }}
              />
            </form>

            {isDropdownOpen && (
              <div className="search-dropdown">
                {searchResults.users.length === 0 && searchResults.repositories.length === 0 ? (
                  <div className="search-empty">No results found</div>
                ) : (
                  <>
                    {searchResults.repositories.length > 0 && (
                      <div className="search-section">
                        <div className="search-section-title">Repositories</div>
                        {searchResults.repositories.map((repo) => (
                          <div
                            key={repo._id}
                            className="search-item"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              setSearch("");
                              navigate(`/repo/${repo._id}`);
                            }}
                          >
                            <span className="search-item-icon">📚</span>
                            <span className="search-item-title">{repo.owner?.username} / {repo.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {searchResults.users.length > 0 && (
                      <div className="search-section">
                        <div className="search-section-title">Users</div>
                        {searchResults.users.map((user) => (
                          <div
                            key={user._id}
                            className="search-item"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              setSearch("");
                              navigate(`/profile/${user._id}`);
                            }}
                          >
                            <span className="search-item-icon">👤</span>
                            <span className="search-item-title">{user.username}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="nav-right">
          <button 
            className="notif-btn" 
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            style={{ fontSize: '16px' }}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="notif-container" ref={notifRef}>
            <button 
              className={`notif-btn ${unreadCount > 0 ? 'has-notif' : ''}`}
              style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
              }}
            >
              🔔{unreadCount > 0 && (
                <span 
                  className="notif-badge"
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    minWidth: '20px',
                    height: '20px',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--danger)',
                    color: '#ffffff',
                    border: '2px solid #0d1117',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: '800',
                    lineHeight: '1',
                    boxShadow: '0 0 8px rgba(248, 81, 73, 0.4)'
                  }}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            
            {isNotifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAsRead}
                      style={{ fontSize: '12px', background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="notif-list">
                  {notifications.length === 0 ? (
                    <div className="notif-empty">No notifications</div>
                  ) : (
                    notifications.map((n) => (
                      <div 
                        key={n._id} 
                        className={`notif-item ${!n.read ? 'unread' : ''}`}
                        onClick={() => {
                          if (!n.read) handleToggleRead({ stopPropagation: () => {} }, n);
                          setIsNotifOpen(false);
                          navigate(n.link);
                        }}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                      >
                        <div style={{ flex: 1, paddingRight: '10px' }}>
                          <p>{n.message}</p>
                          <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', opacity: 0.7 }}>
                          <button 
                            onClick={(e) => handleToggleRead(e, n)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--text-color)' }}
                            title={n.read ? "Mark as unread" : "Mark as read"}
                          >
                            {n.read ? "🔘" : "🔵"}
                          </button>
                          <button 
                            onClick={(e) => handleDeleteNotif(e, n._id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--danger)' }}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className={`nav-links ${isMobileMenuOpen ? "open" : ""}`}>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={isActive(item.to) ? "nav-link active" : "nav-link"}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="avatar" onClick={() => navigate("/profile")}>
            {username.charAt(0).toUpperCase()}
          </div>

          <button className="logout-btn-nav" onClick={logoutUser}>Logout</button>

          <button
            className={`mobile-menu-btn ${isMobileMenuOpen ? "open" : ""}`}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
      
      {location.pathname !== '/' && (
        <div className="global-back-wrapper">
          <button className="global-back-btn" onClick={() => navigate(-1)} title="Go Back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back
          </button>
        </div>
      )}
    </>
  );
};

export default Navbar;
