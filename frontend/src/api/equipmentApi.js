import api from "./axios";

// Get all equipment
export const getEquipment = (params) => {
  return api.get("/equipment", { params });
};

// Get equipment by ID
export const getEquipmentById = (id) => {
  return api.get(`/equipment/${id}`);
};

// Create equipment
export const createEquipment = (data) => {
  return api.post("/equipment", data);
};

// Update equipment
export const updateEquipment = (id, data) => {
  return api.put(`/equipment/${id}`, data);
};

// Delete equipment
export const deleteEquipment = (id) => {
  return api.delete(`/equipment/${id}`);
};
