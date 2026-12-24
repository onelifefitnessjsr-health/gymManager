// Member portal: every subscription the member has had, newest first.
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/app/context/useUser";
import PortalHeader from "@/components/member-portal/PortalHeader";
import SubscriptionTimeline from "./components/SubscriptionTimeline";
import { useMemberSubscriptions } from "./hooks/useMemberSubscriptions";

export default function MemberSubscriptions() {
  const { user, logoutUser } = useUser();
  const navigate = useNavigate();
  const { subscriptions, loading, error } = useMemberSubscriptions(user);

  const handleLogout = async () => {
    if (await logoutUser()) navigate("/");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <PortalHeader title="Subscription History" onBack={() => navigate("/user/dashboard")} onLogout={handleLogout} />

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-black uppercase italic tracking-tight text-white mb-2">
            Hey, {user?.name?.split(" ")[0] || "Champ"} 👋
          </h2>
          <p className="text-zinc-500 text-xs md:text-sm uppercase tracking-[0.3em] font-bold">
            Your complete subscription timeline
          </p>
        </motion.div>

        <SubscriptionTimeline loading={loading} error={error} subscriptions={subscriptions} />
      </main>
    </div>
  );
}
