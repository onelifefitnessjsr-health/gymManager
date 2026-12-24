import { useState } from "react";
import { useMemberOverview } from "@/api/members";

const PAGE_SIZE = 12;

export function useBirthdays() {
  const [filterType, setFilterType] = useState("active"); // 'active' | 'all'
  const { data, isLoading: isBirthdayLoading, isError: birthdayError, refetch } = useMemberOverview();
  const membersData = data?.birthdayMembers ?? [];
  const [page, setPage] = useState(1);

  const todayBirthdays = [];
  const upcomingBirthdays = [];
  for (const member of membersData) {
    if (filterType === "active" && !member.active) continue;
    if (member.daysUntil === 0) todayBirthdays.push(member);
    else upcomingBirthdays.push(member);
  }

  const totalPages = Math.max(1, Math.ceil(upcomingBirthdays.length / PAGE_SIZE) || 1);
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedMembers = upcomingBirthdays.slice(startIndex, startIndex + PAGE_SIZE);

  const getBirthdayList = () => refetch();

  const changeFilter = (filter) => {
    setFilterType(filter);
    setPage(1);
  };

  return {
    filterType, changeFilter, todayBirthdays, paginatedMembers,
    currentPage, totalPages, setPage, isBirthdayLoading, birthdayError, getBirthdayList,
  };
}
