import api from "./api";

// register: your view returns { access, refresh }
export async function register(payload) {
  const { data } = await api.post("/auth/register/", payload);
  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
}

// login
export async function login(username, password) {
  const { data } = await api.post("/auth/login/", { username, password });
  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
}

// data
export const getTransactions = () => api.get("/transactions/").then((r) => r.data);
export const addTransaction = (t) => api.post("/transactions/", t).then((r) => r.data);
export const updateTransaction = (id, t) => api.patch(`/transactions/${id}/`, t).then((r) => r.data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}/`);

export const getBudgetItems = () => api.get("/budget-items/").then((r) => r.data);
export const addBudgetItem = (b) => api.post("/budget-items/", b).then((r) => r.data);
export const updateBudgetItem = (id, b) => api.patch(`/budget-items/${id}/`, b).then((r) => r.data);
export const deleteBudgetItem = (id) => api.delete(`/budget-items/${id}/`);