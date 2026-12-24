// One subscription in the member's history: amount paid, days left, progress, dates.
import { priceText } from '@/utils/plans';
import { motion } from "motion/react";
import { Calendar } from "lucide-react";
import { computeDaysLeft } from "@/utils/dates";
import ProgressBar from "@/components/member-portal/ProgressBar";
import { getPlanTheme, urgencyLabel, fmtDate, elapsedPercent } from "@/utils/subscriptionDisplay";

export default function SubscriptionHistoryCard({ subscription: s, index }) {
  const daysLeft = computeDaysLeft(s.start_date, s.end_date) ?? 0;
  const planName = s.plan || "Membership";
  const theme = getPlanTheme(s);
  const urgency = s.status === 'Upcoming' ? { text: 'Upcoming', color: 'text-white', bg: 'bg-zinc-700' } : urgencyLabel(daysLeft);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className={`relative rounded-[2rem] border bg-gradient-to-br ${theme.gradient} ${theme.border} px-6 py-5 overflow-hidden shadow-2xl ${theme.glow}`}
    >
      {/* background glow blob */}
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[60px] opacity-15 bg-white pointer-events-none" />

      <div className="flex flex-wrap gap-2 items-center justify-between mb-4 [overflow-wrap:anywhere]">
        <span className={`text-[9px] font-black uppercase tracking-[0.25em] px-2.5 py-1 rounded-full ${theme.badge}`}>
          {planName}
        </span>
        <span className={`text-[9px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-full border ${urgency.bg} ${urgency.color}`}>
          {urgency.text}
        </span>
      </div>

      <div className="flex items-end justify-between mb-4">
        <div>
          <p className={`text-xs font-black uppercase tracking-[0.3em] ${theme.accent} opacity-70 mb-1`}>
            {s.source === 'self_registration' ? 'Quoted amount' : 'Amount paid'}
          </p>
          <span className={`text-2xl md:text-4xl font-black leading-none [overflow-wrap:anywhere] tracking-tighter ${theme.daysColor}`}>
            {priceText(s.amount || 0)}
          </span>
        </div>
        <div className="text-right">
          <p className={`text-xs font-black uppercase tracking-[0.3em] ${theme.accent} opacity-70 mb-1`}>
            Days Left
          </p>
          <span className={`text-3xl md:text-4xl font-black leading-none tracking-tighter ${theme.daysColor}`}>
            {daysLeft}
          </span>
        </div>
      </div>

      <ProgressBar theme={theme} percent={elapsedPercent(s.start_date, s.end_date)} />

      <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-zinc-600 mb-4">
        <span>Started {fmtDate(s.start_date)}</span>
        <span>Expires {fmtDate(s.end_date)}</span>
      </div>

      <div className="border-t border-white/5 pt-4">
        <div className="flex items-center gap-2">
          <Calendar className={`w-3.5 h-3.5 ${theme.accent}`} />
          <span className={`text-[10px] font-black uppercase tracking-widest ${theme.accent}`}>
            Subscription #{index + 1}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
