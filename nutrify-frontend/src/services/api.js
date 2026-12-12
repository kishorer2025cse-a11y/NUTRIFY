import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").trim();
const apiBaseUrl = rawBaseUrl.replace(/\/+$/, "").replace(/\/api$/i, "");

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 60000,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nutrify_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.includes("/api/users/login") ||
      url.includes("/api/users/register") ||
      url.includes("/api/users/change-password");

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem("nutrify_token");
      localStorage.removeItem("nutrify_user");
      window.dispatchEvent(new Event("nutrify:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export const userAPI = {
  register: (data) => api.post("/api/users/register", data),
  login: (data) => api.post("/api/users/login", data),
  changePassword: (data) => api.post("/api/users/change-password", data)
};

export const foodAPI = {
  getAll: () => api.get("/api/foods/foods"),
  search: (name) => api.get(`/api/foods/search/${encodeURIComponent(name)}`),
  add: (data) => api.post("/api/foods/addNewfood", data),
  update: (id, data) => api.put(`/api/foods/${id}`, data),
  remove: (id) => api.delete(`/api/foods/${id}`)
};

export const trackAPI = {
  add: (data) => api.post("/api/tracks/addfoodTrack", data),
  getMine: (userId) => api.get(`/api/tracks/mytrack/${userId}`),
  getByDate: (userId, date) => api.get(`/api/tracks/mytrack/${userId}/${date}`)
};

export function getErrorMessage(error) {
  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please wait a moment and try again.";
  }
  if (!error.response) {
    return "Unable to reach the server. Check your network connection and backend URL configuration.";
  }
  const data = error.response.data;
  if (data && typeof data === "object") {
    if (data.errors && typeof data.errors === "object") {
      const firstError = Object.values(data.errors).find((item) => item?.message);
      if (firstError?.message) return firstError.message;
    }
    if (data.message) return data.message;
    if (data.error) return data.error;
  }
  if (error.response.status === 404) {
    return "API endpoint not found (404). Verify that VITE_API_URL points to the deployed backend service.";
  }
  return error.message || "Something went wrong. Please try again.";
}

export function getLocalDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default api;
