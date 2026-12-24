// How a member's subscription looks in the member portal: colour theme by plan
// length, status badge by days left, dates and the progress bar.

// Plan tier → card theme
export function getPlanTheme(sub) {
  const days = (new Date(sub.end_date) - new Date(sub.start_date)) / 86400000 + 1;
  if (days >= 365) {
    return {
      gradient: "from-[#1a1400] via-[#2a1f00] to-[#0d0d0d]",
      border: "border-yellow-500/30",
      accent: "text-yellow-400",
      barColor: "bg-yellow-400",
      barTrack: "bg-yellow-900/30",
      badge: "bg-yellow-500/15 text-yellow-300 border border-yellow-500/25",
      glow: "shadow-yellow-900/40",
      daysColor: "text-yellow-300",
    };
  }
  if (days >= 180) {
    return {
      gradient: "from-[#000d1a] via-[#001428] to-[#0d0d0d]",
      border: "border-blue-500/30",
      accent: "text-blue-400",
      barColor: "bg-blue-400",
      barTrack: "bg-blue-900/30",
      badge: "bg-blue-500/15 text-blue-300 border border-blue-500/25",
      glow: "shadow-blue-900/40",
      daysColor: "text-blue-300",
    };
  }
  if (days >= 90) {
    return {
      gradient: "from-[#001a0d] via-[#001f10] to-[#0d0d0d]",
      border: "border-emerald-500/30",
      accent: "text-emerald-400",
      barColor: "bg-emerald-400",
      barTrack: "bg-emerald-900/30",
      badge: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25",
      glow: "shadow-emerald-900/40",
      daysColor: "text-emerald-300",
    };
  }
  return {
    gradient: "from-zinc-900 via-zinc-800/80 to-zinc-900",
    border: "border-white/10",
    accent: "text-zinc-300",
    barColor: "bg-zinc-400",
    barTrack: "bg-zinc-700/50",
    badge: "bg-white/5 text-zinc-400 border border-white/10",
    glow: "shadow-black/60",
    daysColor: "text-white",
  };
}

export function urgencyLabel(days) {
  if (days <= 0)  return { text: "Expired",       color: "text-red-400",     bg: "bg-red-500/10 border-red-500/20" };
  if (days <= 5)  return { text: "Expiring Soon", color: "text-orange-400",  bg: "bg-orange-500/10 border-orange-500/20" };
  if (days <= 15) return { text: "Active",        color: "text-yellow-400",  bg: "bg-yellow-500/10 border-yellow-500/20" };
  return           { text: "Active",              color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" };
}

export const NOT_STARTED_LABEL = { text: "Not started", color: "text-zinc-300", bg: "bg-zinc-700/10 border-zinc-700/20" };

export function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function fmtVal(v) {
  if (v === null || v === undefined || v === "") return "—";
  return String(v);
}

// % of the subscription period already used (100 when the length is unknown)
export function elapsedPercent(startDate, endDate) {
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;
  const now = new Date();
  const totalDays = start && end ? Math.max(0, Math.ceil((end - start) / 86400000)) : 0;
  const elapsed = start ? Math.max(0, Math.min(Math.ceil((now - start) / 86400000), totalDays)) : 0;
  return totalDays > 0 ? Math.round((elapsed / totalDays) * 100) : 100;
}

// Badge colours for a subscription's status
export const statusStyle = (status) => {
  if (status === 'Active')   return 'bg-green-100 text-green-700';
  if (status === 'Upcoming') return 'bg-blue-100 text-blue-700';
  return 'bg-red-100 text-red-700';
};
