import axios from "axios";

const apiBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");

const api = axios.create({
  baseURL: apiBaseUrl,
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
  return error.response?.data?.message || error.response?.data?.error ||
    error.message || "Something went wrong. Please try again.";
}

export function getLocalDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default api;
