import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../utils/api";

const AuthContext = createContext(null);

const storedToken = () => localStorage.getItem("hunger_token");

export function AuthProvider({ children }) {
  const [token, setToken] = useState(storedToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(storedToken()));

  const persistAuth = ({ token: nextToken, user: nextUser }) => {
    localStorage.setItem("hunger_token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const refreshMe = async () => {
    if (!storedToken()) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      localStorage.removeItem("hunger_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshMe();
  }, []);

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    persistAuth(data);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persistAuth(data);
    return data.user;
  };

  const googleLogin = async (credential, role) => {
    const { data } = await api.post("/auth/google", { credential, role });
    persistAuth(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("hunger_token");
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (payload) => {
    try {
      const { data } = await api.put("/user/profile", payload);
      setUser(data.user);
      toast.success("Profile updated");
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const updateAllergies = async (payload) => {
    try {
      const { data } = await api.put("/user/allergies", payload);
      setUser(data.user);
      toast.success("Allergy settings saved");
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const addAddress = async (payload) => {
    try {
      const { data } = await api.post("/user/address", payload);
      setUser(data.user);
      toast.success("Address added");
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const deleteAddress = async (id) => {
    try {
      const { data } = await api.delete(`/user/address/${id}`);
      setUser(data.user);
      toast.success("Address removed");
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const deleteAccount = async () => {
    await api.delete("/user/account", { data: {} });
    logout();
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      googleLogin,
      logout,
      refreshMe,
      updateProfile,
      updateAllergies,
      addAddress,
      deleteAddress,
      deleteAccount,
      setUser
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
