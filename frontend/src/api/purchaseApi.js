import api from "./axios";

export const getPurchases = (params) => api.get("/purchase", { params });

export const getPurchaseById = (id) => api.get(`/purchase/${id}`);

export const createPurchase = (data) => api.post("/purchase", data);
