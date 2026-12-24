import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/app/context/useUser";
import apiClient from "./client";

export const getRecentMembers = () => apiClient.get('/member/recent').then(r => r.data.members);

// All functions return the response body (axios `response.data`).

export const MEMBERS_PAGE_SIZE = 10;

export function useMembersList({ page = 1, filter = 'all', search = '', enabled = true } = {}) {
  const { scope } = useUser();
  const term = search.trim().toLowerCase();
  const params = { page, limit: MEMBERS_PAGE_SIZE, filter };
  return useQuery({
    queryKey: ['members-list', scope, page, filter, term],
    queryFn: context => term ? searchMembers(term, params, { signal: context.signal }) : getMembers(params),
    enabled: enabled && scope?.role === 'admin',
    gcTime: term ? 90_000 : 300_000,
  });
}
export const getMembers = ({ page, limit, filter } = {}) => {
  const query = page ? `?page=${page}&limit=${limit}&filter=${filter}` : "";
  return apiClient.get(`/member/get-members${query}`).then((r) => r.data);
};

// q: search text. Optional page/limit/filter for the paginated members list.
export const searchMembers = (q, { page, limit, filter } = {}, { signal } = {}) => {
  let query = `?q=${encodeURIComponent(q)}`;
  if (page) query += `&page=${page}&limit=${limit}&filter=${filter}`;
  return apiClient.get(`/member/search${query}`, { signal }).then((r) => r.data);
};

export const getMember = (memberId) =>
  apiClient.get(`/member/${memberId}`).then((r) => r.data);

export const addMember = (formData) =>
  apiClient.post("/member/add", formData).then((r) => r.data);

export const updateMember = (memberId, formData) =>
  apiClient
    .put(`/member/${memberId}`, formData, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);

export const memberOverviewKey = ['dashboard', 'birthdays'];

export function useMemberOverview() {
  const { user, scope } = useUser();
  return useQuery({
    queryKey: [...memberOverviewKey, scope],
    queryFn: () => apiClient.get('/member/get-birthdays').then(r => r.data),
    enabled: user?.role === 'admin' && Boolean(user.gym_id),
    staleTime: 5 * 60_000
  });
}
