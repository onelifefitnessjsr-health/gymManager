import apiClient from "./client";

// All functions return the response body (axios `response.data`).

export const getMemberProfile = (userId, { signal } = {}) =>
  apiClient
    .post("/user/profile", { userId }, { signal, headers: { Accept: "application/json" } })
    .then((r) => r.data);

export const getMemberOwnSubscriptions = () =>
  apiClient.post("/user/subscriptions", {}).then((r) => r.data);
