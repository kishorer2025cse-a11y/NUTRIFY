import * as React from "react";
import { userAPI } from "../services/api";

const AuthContext = React.createContext(null);

function saveLogin(responseData) {
  const token =
    responseData.token ||
    responseData.accessToken ||
    responseData.data?.token;

  if (!token) {
    throw new Error("The login response did not include an authentication token.");
  }

  const rawUser =
    responseData.user ||
    responseData.data?.user ||
    responseData.data ||
    {};

  const user = {
    ...rawUser,
    _id: rawUser._id || rawUser.id || responseData.userId || responseData.data?.userId,
    name: rawUser.name || rawUser.username || "Nutrify User",
    email: rawUser.email || "",
    role: rawUser.role || "user",
    mustChangePassword: Boolean(rawUser.mustChangePassword)
  };

  localStorage.setItem("nutrify_token", token);
  localStorage.setItem("nutrify_user", JSON.stringify(user));
  return user;
}

export function AuthProvider({ children }) {
  const [user, setUser] = React.useState(() => {
    try {
      const token = localStorage.getItem("nutrify_token");
      const raw = localStorage.getItem("nutrify_user");
      if (!token || !raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });

  const logout = React.useCallback(() => {
    localStorage.removeItem("nutrify_token");
    localStorage.removeItem("nutrify_user");
    setUser(null);
  }, []);

  React.useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("nutrify:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("nutrify:unauthorized", handleUnauthorized);
  }, [logout]);

  async function login(values) {
    const response = await userAPI.login(values);
    const loggedUser = saveLogin(response.data);
    setUser(loggedUser);
    return loggedUser;
  }

  async function register(values) {
    return userAPI.register(values);
  }

  function updateUser(updates) {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      localStorage.setItem("nutrify_user", JSON.stringify(next));
      return next;
    });
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return React.useContext(AuthContext);
}
