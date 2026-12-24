// Member portal home: membership card, community links and profile details.
import { useNavigate } from "react-router-dom";
import { useUser } from "@/app/context/useUser";
import PortalHeader from "@/components/member-portal/PortalHeader";
import MembershipCard from "./components/MembershipCard";
import CommunityLinks from "./components/CommunityLinks";
import MemberInfoCards from "./components/MemberInfoCards";
import { useMemberProfile } from "./hooks/useMemberProfile";

export default function MemberDashboard() {
  const { user, logoutUser } = useUser();
  const navigate = useNavigate();
  const { profile, loading, error } = useMemberProfile(user);

  const handleLogout = async () => {
    if (await logoutUser()) navigate("/");
  };

  const member = profile?.user || user || {};

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <PortalHeader title={`Hey, ${member.name?.split(" ")[0] || "Champ"} 👋`} onLogout={handleLogout} />

      <main className="max-w-2xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-5">
        <MembershipCard loading={loading} error={error} subscription={profile?.subscription ?? null} />
        <button className="w-full rounded-xl border border-white/20 p-3 text-sm font-semibold" onClick={() => navigate("/user/subscriptions")}>Subscription history</button>
        <CommunityLinks />
        <MemberInfoCards member={member} />
      </main>
    </div>
  );
}
