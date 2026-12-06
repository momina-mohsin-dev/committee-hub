import axios from "axios";

// One axios "instance" with the backend address built in
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Before EVERY request: attach the token if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any error into a readable message for the user
export const getErrorMessage = (err) =>
  err.response?.data?.message ||
  "Could not reach the server. Check your connection.";

export default api;
