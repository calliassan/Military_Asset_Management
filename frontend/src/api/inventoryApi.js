import api from "./axios";

export const getInventory = (params) => {
  return api.get("/inventory", { params });
};

export const getInventoryById = (id) => {
  return api.get(`/inventory/${id}`);
};

export const getInventoryByBase = (baseId) => {
  return api.get(`/inventory/base/${baseId}`);
};

export const getInventoryByEquipment = (equipmentId) => {
  return api.get(`/inventory/equipment/${equipmentId}`);
};

export const getLowStock = () => {
  return api.get("/inventory/low-stock/list");
};

export const getInventorySummary = () => {
  return api.get("/inventory/summary/dashboard");
};
