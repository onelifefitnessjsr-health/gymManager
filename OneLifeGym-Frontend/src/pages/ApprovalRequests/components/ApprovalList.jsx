import { useState } from "react";
import ApprovalRequestCard from "./ApprovalRequestCard";

export default function ApprovalList({ approvals, onEditMember, onApprove, admin }) {
  const { requests, loading, loadError, fetchRequests, handleReject } = approvals;
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 bg-(--panel) rounded-2xl border border-gray-200">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-(--accent) mb-4"></div>
        <p className="text-gray-500 font-medium tracking-wide">Loading requests...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="p-8 text-center bg-(--panel) rounded-2xl border border-red-200 text-red-700">
        Could not load approval requests.{" "}
        <button type="button" onClick={() => fetchRequests()} className="underline">Retry</button>
      </div>
    );
  }

  if (!requests.length) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-center px-4 bg-(--panel) rounded-2xl border border-gray-200">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-(--muted)">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-800">No pending requests</h3>
        <p className="text-gray-500 mt-2 max-w-sm">You're all caught up! There are no user approvals waiting at the moment.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {requests.map((request) => (
        <ApprovalRequestCard
          key={request._id}
          request={request}
          isOpen={expandedId === request._id}
          onToggle={() => toggleExpand(request._id)}
          onApprove={(event) => { event.stopPropagation(); onApprove(request); }}
          onReject={admin ? (event) => handleReject(event, request._id) : null}
          onEditMember={() => onEditMember(request)}

        />
      ))}
    </div>
  );
}
