import { motion } from "motion/react";
import { Flame } from "lucide-react";
import SubscriptionHistoryCard from "./SubscriptionHistoryCard";

export default function SubscriptionTimeline({ loading, error, subscriptions }) {
  return (
    <>
      {loading ? (
        <div className="rounded-[2rem] border border-white/10 bg-zinc-900 p-12 flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-500/20 bg-red-500/5 p-8 text-center text-red-400 font-bold text-sm">
          {error}
        </div>
      ) : subscriptions.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-12 text-center"
        >
          <Flame className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500 font-black uppercase tracking-widest text-base mb-2">No Subscriptions Found</p>
          <p className="text-zinc-700 text-xs uppercase tracking-wider">Visit the gym to get started on your fitness journey</p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {subscriptions.map((s, idx) => (
            <SubscriptionHistoryCard key={s._id} subscription={s} index={idx} />
          ))}
        </div>
      )}
    </>
  );
}
