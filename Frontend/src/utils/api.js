import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
};

export const expenseAPI = {
  getAll: () => api.get("/expenses"),
  getMonthly: (month, year) => api.get(`/expenses/monthly?month=${month}&year=${year}`),
  getMonthlyTotal: (month, year) => api.get(`/expenses/monthly/total?month=${month}&year=${year}`),
  getCategorySummary: (month, year) => api.get(`/expenses/category-summary?month=${month}&year=${year}`),
  add: (data) => api.post("/expenses", data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const incomeAPI = {
  getAll: () => api.get("/incomes"),
  getMonthly: (month, year) => api.get(`/incomes/monthly?month=${month}&year=${year}`),
  getMonthlyTotal: (month, year) => api.get(`/incomes/monthly/total?month=${month}&year=${year}`),
  add: (data) => api.post("/incomes", data),
  update: (id, data) => api.put(`/incomes/${id}`, data),
  delete: (id) => api.delete(`/incomes/${id}`),
};

export const budgetAPI = {
  getMonthly: (month, year) => api.get(`/budgets?month=${month}&year=${year}`),
  set: (data) => api.post("/budgets", data),
  update: (id, data) => api.put(`/budgets/${id}`, data),
  delete: (id) => api.delete(`/budgets/${id}`),
};

export const goalAPI = {
  getAll: () => api.get("/goals"),
  add: (data) => api.post("/goals", data),
  updateSaved: (id, amount) => api.patch(`/goals/${id}/add-savings`, { amount }),
  delete: (id) => api.delete(`/goals/${id}`),
};

export default api;