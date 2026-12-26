import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useMembersList } from "@/api/members";
import ShowMemberModal from "@/components/members/ShowMemberModal";
import MembersToolbar from "./MembersToolbar";
import RecentMembers from "./RecentMembers";
import SearchMembersModal from "./SearchMembersModal";

export default function MembersSection() {
  const [dialog, setDialog] = useState(null);
  const navigate = useNavigate();
  const { openAddMember } = useOutletContext();
  const members = useMembersList();

  const close = () => setDialog(null);
  const showMember = (member) => setDialog({ type: "details", member });

  return (
    <>
      <section aria-label="Members" className="max-sm:-mx-1">
        <MembersToolbar
          onAddMember={openAddMember}
          onSearch={() => setDialog({ type: "search" })}
        />
        <RecentMembers
          query={members}
          onSelectMember={showMember}
          onShowAll={() => navigate("/admin/members")}
        />
      </section>
      {dialog?.type === "search" && <SearchMembersModal onClose={close} onSelectMember={showMember} />}
      <ShowMemberModal
        isOpen={dialog?.type === "details"}
        member={dialog?.member}
        onClose={close}
      />
    </>
  );
}
