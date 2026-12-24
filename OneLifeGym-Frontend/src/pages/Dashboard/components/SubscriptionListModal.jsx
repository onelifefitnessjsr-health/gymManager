import { useState } from "react";
import ExpiryDetails from "./ExpiryDetails";
import SheetModal from "@/components/ui/SheetModal";
import SubscriptionMemberRow from "./SubscriptionMemberRow";

export default function SubscriptionListModal({ expired, members = [], onClose }) {
  const [selectedMember, setSelectedMember] = useState(null);
  const count = members.length;
  const countLabel = `${count} member${count !== 1 ? "s" : ""}`;

  return (
    <>
      <SheetModal
        title={expired ? "Expired Subscriptions" : "Expiring Soon"}
        subtitle={expired ? countLabel : `${countLabel} · next 10 days`}
        onClose={onClose}
      >
        <div className="overflow-y-auto flex-1">
          {count === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6">
              <p className="text-gray-600 font-medium">
                {expired ? "No expired subscriptions" : "No expiring subscriptions"}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {expired ? "No expired plans to display" : "No memberships expire in the next 10 days"}
              </p>
            </div>
          ) : (
            members.map((member, idx) => (
              <SubscriptionMemberRow
                key={member._id || idx}
                member={member}
                expired={expired}
                onSelect={setSelectedMember}
              />
            ))
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-100 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 staff-secondary text-sm"
          >
            Close
          </button>
        </div>
      </SheetModal>
      {selectedMember && <ExpiryDetails member={selectedMember} onClose={() => setSelectedMember(null)}/>}
    </>
  );
}
