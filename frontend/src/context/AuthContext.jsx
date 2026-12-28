// src/context/AuthContext.jsx

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getMe } from "../api/auth.api";

const AuthContext = createContext(null);

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");

    if (token && userId) {
      setCurrentUser(userId);
      // Fetch full profile from /me endpoint
      getMe()
        .then((res) => {
          const payload = res.data?.data || res.data;
          const user = payload?.user || payload;
          if (user) {
            setUserProfile(user);
            // Sync localStorage with server data
            if (user.username) localStorage.setItem("username", user.username);
          }
        })
        .catch(() => {
          // Token may be expired — clear and redirect
          localStorage.removeItem("token");
          localStorage.removeItem("userId");
          localStorage.removeItem("username");
          setCurrentUser(null);
          setUserProfile(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    setCurrentUser(null);
    setUserProfile(null);
  };

  const value = useMemo(
    () => ({
      currentUser,
      setCurrentUser,
      userProfile,
      setUserProfile,
      isAuthenticated: !!currentUser,
      logout,
    }),
    [currentUser, userProfile]
  );

  if (loading) return null;

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};