// The big "days remaining" membership card on the member dashboard,
// including its loading, error and no-membership states.
import { motion } from "motion/react";
import { Calendar, Flame } from "lucide-react";
import { computeDaysLeft, isYetToStart } from "@/utils/dates";
import ProgressBar from "@/components/member-portal/ProgressBar";
import { getPlanTheme, urgencyLabel, NOT_STARTED_LABEL, fmtDate, elapsedPercent } from "@/utils/subscriptionDisplay";

function ActiveMembership({ sub }) {
  const daysLeft = computeDaysLeft(sub?.start_date, sub?.end_date) ?? 0;
  const yetToStart = isYetToStart(sub?.start_date);
  const planName = sub?.plan || "";
  const theme = getPlanTheme(sub);
  const urgency = yetToStart ? NOT_STARTED_LABEL : urgencyLabel(daysLeft);

  return (
    <div className={`relative rounded-[2rem] border bg-gradient-to-br ${theme.gradient} ${theme.border} px-7 py-6 overflow-hidden shadow-2xl ${theme.glow}`}>
      {/* background glow blob */}
      <div className="absolute -top-14 -right-14 w-48 h-48 rounded-full blur-[70px] opacity-20 bg-white pointer-events-none" />

      {/* plan badge + status */}
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5 [overflow-wrap:anywhere]">
        <span className={`text-[10px] font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full ${theme.badge}`}>
          {planName || "Membership"}
        </span>
        <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border ${urgency.bg} ${urgency.color}`}>
          {urgency.text}
        </span>
      </div>

      {/* Days left — hero number */}
      <div className="mb-1">
        <span className={`text-[clamp(32px,9vw,72px)] font-black leading-none tracking-tighter ${theme.daysColor}`}>
          {yetToStart ? "Upcoming" : daysLeft}
        </span>
      </div>
      <p className={`text-xs font-black uppercase tracking-[0.4em] mb-6 ${theme.accent} opacity-70`}>
        Days Remaining
      </p>

      <ProgressBar theme={theme} percent={elapsedPercent(sub?.start_date, sub?.end_date)} />

      <div className="flex items-start sm:items-center justify-between text-[10px] sm:text-[11px] font-black uppercase tracking-widest sm:tracking-[0.2em] text-zinc-600 mb-6 gap-2">
        <span className="text-left">Starts <br className="block sm:hidden" /> {fmtDate(sub?.start_date)}</span>
        <span className="text-right">Expires <br className="block sm:hidden" /> {fmtDate(sub?.end_date)}</span>
      </div>

      <div className="border-t border-white/5 pt-5">
        <div className="flex items-center gap-2">
          <Calendar className={`w-4 h-4 ${theme.accent}`} />
          <span className={`text-xs font-black uppercase tracking-widest [overflow-wrap:anywhere] ${theme.accent}`}>
            {planName}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function MembershipCard({ loading, error, subscription }) {
  const noSub = !subscription || (Array.isArray(subscription) && subscription.length === 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      {loading ? (
        <div className="rounded-[2rem] border border-white/10 bg-zinc-900 p-8 flex items-center justify-center min-h-[220px]">
          <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-500/20 bg-red-500/5 p-7 text-center text-red-400 font-bold text-sm">
          {error}
        </div>
      ) : noSub ? (
        <div className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-8 text-center">
          <Flame className="w-9 h-9 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 font-black uppercase tracking-widest text-sm">No active membership</p>
          <p className="text-zinc-700 text-xs mt-1.5 uppercase tracking-wider">Visit the gym to get started</p>
        </div>
      ) : (
        <ActiveMembership sub={subscription} />
      )}
    </motion.div>
  );
}
