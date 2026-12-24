import axios from "axios";
import { API_BASE_URL } from "@/config/api.config";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

if (!API_BASE_URL) {
  apiClient.interceptors.request.use(() => {
    throw new Error('The gym API URL is missing or unsafe.');
  });
}

// True when a request was cancelled on purpose (AbortController / newer request fired).
export const isRequestCanceled = (err) =>
  axios.isCancel(err) || err?.code === "ERR_CANCELED" || err?.name === "AbortError";

// Older uploads may use a local path. Hosted member photos already have a full URL.
export const assetUrl = (path) => /^https?:\/\//i.test(path) ? path : API_BASE_URL ? `${API_BASE_URL}${path}` : undefined;

export default apiClient;
