import api from "./axios";

// Get all bases (supports page, limit, search)
export const getBases = (params) => {
  return api.get("/bases", { params });
};

// Get base by ID
export const getBaseById = (id) => {
  return api.get(`/bases/${id}`);
};

// Create a new base
export const createBase = (data) => {
  return api.post("/bases", data);
};

// Update an existing base
export const updateBase = (id, data) => {
  return api.put(`/bases/${id}`, data);
};

// Delete a base
export const deleteBase = (id) => {
  return api.delete(`/bases/${id}`);
};
