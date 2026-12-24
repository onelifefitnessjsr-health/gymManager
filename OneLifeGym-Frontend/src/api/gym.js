import apiClient from "./client";

export const updateGymName = (gymName) =>
  apiClient.put("/admin/update-gym-name", { gym_name: gymName }).then((r) => r.data);

export const createManager = fields =>
  apiClient.post('/admin/managers', fields).then(response => response.data);
