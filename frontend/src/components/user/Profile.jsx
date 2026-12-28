import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/profile.css";
import Navbar from "../common/Navbar";
import HeatMapProfile from "./ContributionHeatmap";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../common/LoadingSpinner";
import Skeleton from "../common/Skeleton";
import { getProfile, updateProfile, followUser, getSocialStats } from "../../api/auth.api";

const Profile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { setCurrentUser } = useAuth();

  const currentUserId = localStorage.getItem("userId");
  const profileId = id || currentUserId;
  const isOwnProfile = profileId === currentUserId;

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("repositories");
  const [socialData, setSocialData] = useState({ followers: [], following: [] });
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [userDetails, setUserDetails] = useState({
    username: "Developer",
    repositories: [],
    followedUsers: [],
    followersCount: 0,
    followingCount: 0,
    totalStarsReceived: 0
  });

  const fetchProfile = useCallback(async () => {
    try {
      const res = await getProfile(profileId);
      const payload = res.data.data || res.data;
      setUserDetails(payload.user);
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  const fetchSocial = useCallback(async () => {
    try {
      const res = await getSocialStats(profileId);
      const payload = res.data.data || res.data;
      setSocialData({
        followers: payload.followers || [],
        following: payload.following || []
      });
    } catch {
      console.error("Failed to fetch social stats");
    }
  }, [profileId]);
  
  useEffect(() => {
    fetchProfile();
    fetchSocial();
  }, [fetchProfile, fetchSocial]);

  const handleChange = (e) => {
    setUserDetails((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      await updateProfile(profileId, userDetails);
      toast.success("Profile updated");
      setEditMode(false);
      fetchProfile();
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleFollow = async () => {
    try {
      const res = await followUser(currentUserId, profileId);
      toast.success(res.data.message);
      fetchProfile();
      fetchSocial();
    } catch {
      toast.error("Follow failed");
    }
  };

  const logoutUser = () => {
    localStorage.clear();
    setCurrentUser(null);
    navigate("/auth");
  };

  return (
    <>
      <Navbar />

      <section className="profile-wrapper">
        <aside className="profile-sidebar">
          {loading ? (
            <Skeleton type="profile" />
          ) : userDetails.avatar ? (
            <img src={userDetails.avatar} alt="avatar" className="real-avatar" />
          ) : (
            <div className="avatar-large">
              {userDetails.username?.charAt(0).toUpperCase()}
            </div>
          )}

          {!loading && (
            <div className="sidebar-info">
            <h2>{userDetails.username}</h2>
            <p className="username-light">@{userDetails.username}</p>
            <p className="bio">{userDetails.bio || "No bio yet."}</p>

            <div className="mini-stats-grid">
              <div className="mini-stat">
                <span>{userDetails.followersCount}</span> followers
              </div>
              <div className="mini-stat">
                <span>{userDetails.followingCount}</span> following
              </div>
              <div className="mini-stat">
                <span>⭐ {userDetails.totalStarsReceived}</span> stars
              </div>
            </div>

            <div className="contact-info">
              <p className="mini-info">
                📍 {userDetails.location || "No location"}
              </p>
              <p className="mini-info">
                🔗 {userDetails.website ? (
                  <a href={userDetails.website} target="_blank" rel="noreferrer">
                    {userDetails.website}
                  </a>
                ) : (
                  "No website"
                )}
              </p>
            </div>

            {isOwnProfile ? (
              <div className="sidebar-actions">
                <button
                  className="btn btn-premium"
                  style={{ width: '100%' }}
                  onClick={() => setEditMode(!editMode)}
                >
                  {editMode ? "✕ Cancel" : "✎ Edit Profile"}
                </button>
              </div>
            ) : (
              <button
                className="btn btn-primary-glow"
                style={{ width: '100%' }}
                onClick={handleFollow}
              >
                {userDetails.followedUsers?.some(u => u._id === currentUserId) ? "✓ Unfollow" : "＋ Follow"}
              </button>
            )}

            {editMode && (
              <div className="edit-form-sidebar">
                <div className="edit-input-group">
                  <label>Bio</label>
                  <textarea
                    className="edit-textarea"
                    name="bio"
                    rows="3"
                    placeholder="Tell us about yourself"
                    value={userDetails.bio}
                    onChange={handleChange}
                  />
                </div>
                <div className="edit-input-group">
                  <label>Avatar URL</label>
                  <input
                    className="edit-input"
                    name="avatar"
                    placeholder="https://example.com/avatar.png"
                    value={userDetails.avatar}
                    onChange={handleChange}
                  />
                </div>
                <div className="edit-input-group">
                  <label>Location</label>
                  <input
                    className="edit-input"
                    name="location"
                    placeholder="City, Country"
                    value={userDetails.location}
                    onChange={handleChange}
                  />
                </div>
                <div className="edit-input-group">
                  <label>Website</label>
                  <input
                    className="edit-input"
                    name="website"
                    placeholder="https://yourlink.com"
                    value={userDetails.website}
                    onChange={handleChange}
                  />
                </div>
                <button
                  className="btn btn-primary-glow"
                  style={{ width: '100%' }}
                  onClick={saveProfile}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "✓ Save Changes"}
                </button>
              </div>
            )}
          </div>
          )}
        </aside>

        <main className="profile-main">
          <div className="profile-tabs">
            <button 
              className={activeTab === "repositories" ? "tab active" : "tab"}
              onClick={() => setActiveTab("repositories")}
            >
              Repositories <span className="tab-count">{userDetails.repositories?.length}</span>
            </button>
            <button 
              className={activeTab === "followers" ? "tab active" : "tab"}
              onClick={() => setActiveTab("followers")}
            >
              Followers <span className="tab-count">{userDetails.followersCount}</span>
            </button>
            <button 
              className={activeTab === "following" ? "tab active" : "tab"}
              onClick={() => setActiveTab("following")}
            >
              Following <span className="tab-count">{userDetails.followingCount}</span>
            </button>
          </div>

          <div className="tab-content">
            {activeTab === "repositories" && (
              <div className="section-card">
                {loading ? (
                  <div className="repo-grid">
                    <Skeleton type="repo" />
                    <Skeleton type="repo" />
                    <Skeleton type="repo" />
                  </div>
                ) : userDetails.repositories?.length > 0 ? (
                  <div className="repo-grid">
                    {userDetails.repositories.map((repo) => (
                      <div
                        key={repo._id}
                        className="repo-box"
                        onClick={() => navigate(`/repo/${repo._id}`)}
                      >
                        <div className="repo-box-header">
                          <h4>{repo.name}</h4>
                          <span className="visibility-badge">{repo.visibility}</span>
                        </div>
                        <p>{repo.description || "No description provided."}</p>
                        <div className="repo-box-footer">
                          <span>⭐ {repo.stars?.length || 0}</span>
                          <span>Updated {new Date(repo.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-card">This user doesn't have any repositories yet.</div>
                )}
              </div>
            )}

            {activeTab === "followers" && (
              <div className="section-card">
                <div className="social-grid">
                  {socialData.followers.length > 0 ? (
                    socialData.followers.map(user => (
                      <div key={user._id} className="social-card" onClick={() => navigate(`/profile/${user._id}`)}>
                        <div className="social-avatar">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="social-info">
                          <h5>{user.username}</h5>
                          <p>{user.bio || "No bio"}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-card">No followers yet.</div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "following" && (
              <div className="section-card">
                <div className="social-grid">
                  {socialData.following.length > 0 ? (
                    socialData.following.map(user => (
                      <div key={user._id} className="social-card" onClick={() => navigate(`/profile/${user._id}`)}>
                        <div className="social-avatar">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="social-info">
                          <h5>{user.username}</h5>
                          <p>{user.bio || "No bio"}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-card">Not following anyone yet.</div>
                  )}
                </div>
              </div>
            )}

            <div className="section-card heatmap-section">
              <HeatMapProfile userId={profileId} refreshTrigger={userDetails.followersCount + userDetails.followingCount} />
            </div>
          </div>
        </main>
      </section>
    </>
  );
};

export default Profile;
