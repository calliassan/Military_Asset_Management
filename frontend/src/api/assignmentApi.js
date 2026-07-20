import api from "./axios";

export const getAssignments = (params) => api.get("/assignment", { params });

export const getAssignmentById = (id) => api.get(`/assignment/${id}`);

export const createAssignment = (data) => api.post("/assignment", data);
