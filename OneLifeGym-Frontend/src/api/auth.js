import apiClient from "./client";

// All functions return the response body (axios `response.data`).
// Errors are axios errors, so `error.response?.data?.message` works in callers.

/* ── Admin ── */

export const adminLogin = (identifier, password) =>
  apiClient.post("/auth/login", { data: identifier, password }).then((r) => r.data);

export const getLocalAdminSetup = () =>
  apiClient.get("/auth/local-admin").then((r) => r.data);

export const createLocalAdmin = (fields) =>
  apiClient.post("/auth/local-admin", fields).then((r) => r.data);

export const registerGym = (fields) =>
  apiClient.post("/auth/signup", fields).then((r) => r.data);

export const verifyAdminOtp = (email, inputOtp) =>
  apiClient.post("/auth/verify-otp", { email, inputOtp }).then((r) => r.data);

export const requestAdminPasswordReset = (email) =>
  apiClient.post("/auth/reset-password", { email }).then((r) => r.data);

export const verifyAdminResetOtp = (email, otp) =>
  apiClient.post("/auth/reset-password/verify-otp", { email, otp }).then((r) => r.data);

export const changeAdminPassword = (email, newPassword, resetToken) =>
  apiClient.post("/auth/change-password", { email, newPassword, resetToken }).then((r) => r.data);

/* ── Member ── */

// payload: { phone, dob: "DD/MM/YYYY" }
export const memberLogin = (payload) =>
  apiClient.post("/auth/user-login", payload).then((r) => r.data);

// formData: FormData with the registration fields (+ optional image)
export const registerMember = (formData) =>
  apiClient
    .post("/auth/user-register", formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export const requestMemberPasswordReset = (email) =>
  apiClient.post("/auth/user-reset-password", { email }).then((r) => r.data);

export const verifyMemberResetOtp = (email, otp) =>
  apiClient.post("/auth/user-reset-password-otp", { email, otp }).then((r) => r.data);

export const changeMemberPassword = (email, newPassword, resetToken) =>
  apiClient.post("/auth/user-change-password", { email, newPassword, resetToken }).then((r) => r.data);

/* ── Shared ── */

export const logout = () => apiClient.post("/auth/logout").then(r => r.data);
