import api from "./axios";

export const getTransfers = (params) => api.get("/transfer", { params });

export const getTransferById = (id) => api.get(`/transfer/${id}`);

export const createTransfer = (data) => api.post("/transfer", data);
