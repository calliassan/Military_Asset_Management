import api from "./axios";

export const getAssignments = (params) => api.get("/assignments", { params });

export const getAssignmentById = (id) => api.get(`/assignments/${id}`);

export const createAssignment = (data) => api.post("/assignments", data);
