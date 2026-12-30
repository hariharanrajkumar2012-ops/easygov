import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD
    ? "https://easygov-dq5k.onrender.com/api"
    : "http://localhost:5000/api")
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("easygov_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || "Unable to reach EasyGov. Please try again.";
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status, code: error.code }));
  }
);

export default api;
