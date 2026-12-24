// Keep inactive pages stale until they are visited again. Invalidate each active query once.
export function refreshMemberData(client, { memberId, profileOnly = false } = {}) {
  return client.invalidateQueries({
    predicate: ({ queryKey: [area, detail] }) => {
      if (area === 'members-list' || area === 'invoices') return true;
      if (area === 'dashboard') return detail !== 'pendingApprovals' && (!profileOnly || detail !== 'monthlyFinance');
      if (area === 'finance') return detail === 'transactions';
      if (profileOnly) return false;
      if (area === 'member-details' || area === 'subscriptions') return detail === memberId;
      return area === 'expenses' || (area === 'plans' && detail === 'all');
    },
  });
}
