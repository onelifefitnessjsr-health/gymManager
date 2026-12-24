// "Join Community" (WhatsApp group) and "Rate Us" (Google review) cards.
// Links come from gymConfig.memberLinks; a card whose link is "" is hidden.
import { motion } from "motion/react";
import { ChevronRight, MessageCircle, Star } from "lucide-react";
import gymConfig from "@/config/gym.config";

const LINKS = [
  {
    href: gymConfig.memberLinks.whatsappGroup,
    title: "Join Community",
    subtitle: "WhatsApp Group",
    icon: MessageCircle,
    delay: 0.05,
    color: "emerald",
  },
  {
    href: gymConfig.memberLinks.googleReview,
    title: "Rate Us",
    subtitle: "Google Review",
    icon: Star,
    delay: 0.1,
    color: "yellow",
  },
].filter((link) => link.href);

// Full class strings so Tailwind can see them.
const COLORS = {
  emerald: {
    card: "from-emerald-900/20 hover:border-emerald-500/30",
    iconBox: "bg-emerald-500/10 border-emerald-500/20 group-hover:bg-emerald-500/20",
    icon: "text-emerald-400",
    chevron: "group-hover:text-emerald-400",
  },
  yellow: {
    card: "from-yellow-900/20 hover:border-yellow-500/30",
    iconBox: "bg-yellow-500/10 border-yellow-500/20 group-hover:bg-yellow-500/20",
    icon: "text-yellow-400",
    chevron: "group-hover:text-yellow-400",
  },
};

export default function CommunityLinks() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {LINKS.map(({ href, title, subtitle, icon, delay, color }) => {
        const Icon = icon;
        const c = COLORS[color];
        return (
          <motion.a
            key={title}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay }}
            className={`group rounded-2xl border border-white/5 bg-gradient-to-br ${c.card} via-zinc-900/50 to-zinc-900/30 backdrop-blur-xl p-5 transition-all cursor-pointer`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center flex-shrink-0 transition-all ${c.iconBox}`}>
                <Icon className={`w-6 h-6 ${c.icon}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-black uppercase tracking-wider text-white mb-0.5">
                  {title}
                </h3>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                  {subtitle}
                </p>
              </div>
              <ChevronRight className={`w-5 h-5 text-zinc-600 group-hover:translate-x-1 transition-all ${c.chevron}`} />
            </div>
          </motion.a>
        );
      })}
    </div>
  );
}
