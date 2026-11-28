import React, { createContext, useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [navKey, setNavKey] = useState(0);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedUserData = await AsyncStorage.getItem("userData");
        if (storedUserData) {
          const parsed = JSON.parse(storedUserData);
          setUser(parsed);
          // Silently sync live user fields (avatarUrl, verificationStatus, profileComplete)
          api
            .get("/auth/me")
            .then(async (res) => {
              if (res.data?.user) {
                setUser(res.data.user);
                await AsyncStorage.setItem("userData", JSON.stringify(res.data.user));
              }
            })
            .catch(() => {});
        }
      } catch (error) {
        console.error("Failed to restore session from storage:", error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const clearLocalSession = async () => {
    setUser(null);
    await AsyncStorage.multiRemove(["userData", "authToken", "userCookie"]);
    setNavKey((prevKey) => prevKey + 1);
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const userData = response.data.user;
    const token = response.data.token;

    if (token) {
      await AsyncStorage.setItem("authToken", token);
    }

    const setCookie = response.headers["set-cookie"] || response.headers["Set-Cookie"];
    if (setCookie) {
      const cookieString = Array.isArray(setCookie) ? setCookie.join("; ") : setCookie;
      await AsyncStorage.setItem("userCookie", cookieString);
    }

    await AsyncStorage.setItem("userData", JSON.stringify(userData));
    setUser(userData);
    return response.data;
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      await clearLocalSession();
      setIsLoading(false);
    }
  };

  const deleteAccount = async () => {
    await api.delete("/users/account");
    await clearLocalSession();
  };

  const syncCurrentUser = useCallback(async () => {
    try {
      const res = await api.get("/auth/me");
      if (res.data?.user) {
        setUser(res.data.user);
        await AsyncStorage.setItem("userData", JSON.stringify(res.data.user));
        return res.data.user;
      }
    } catch (error) {
      console.error("Failed to sync user:", error);
    }
    return null;
  }, []);

  const refreshUserProfile = useCallback(
    async (extraFields = {}) => {
      if (!user) return;
      const updatedUser = { ...user, profileComplete: true, ...extraFields };
      setUser(updatedUser);
      await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
    },
    [user]
  );

  const updateUserFields = useCallback(
    async (fields = {}) => {
      if (!user) return;
      const updatedUser = { ...user, ...fields };
      setUser(updatedUser);
      await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
    },
    [user]
  );

  const markEmailVerified = useCallback(async () => {
    if (!user) return;
    const updatedUser = { ...user, isEmailVerified: true };
    setUser(updatedUser);
    await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
  }, [user]);

  const registerPushToken = async (token) => {
    if (!token) return;
    try {
      await api.post("/notifications/register-token", { token });
    } catch (error) {
      console.error("Failed to register token with backend:", error);
    }
  };

  const refreshUserVerification = useCallback(
    async (newStatus, extraFields = {}) => {
      if (!user) return;
      const updatedUser = { ...user, verificationStatus: newStatus, ...extraFields };
      setUser(updatedUser);
      await AsyncStorage.setItem("userData", JSON.stringify(updatedUser));
      setNavKey((prevKey) => prevKey + 1);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        deleteAccount,
        syncCurrentUser,
        refreshUserProfile,
        updateUserFields,
        markEmailVerified,
        refreshUserVerification,
        registerPushToken,
        navKey,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
