// Sticky dark header of the member portal: optional back button, gym name, title, Logout.
import { ArrowLeft, LogOut } from "lucide-react";
import gymConfig from "@/config/gym.config";

export default function PortalHeader({ title, onBack, onLogout }) {
  const heading = (
    <div>
      <p className="text-[9px] uppercase tracking-[0.35em] font-black text-zinc-600">{gymConfig.name}</p>
      <h1 className="text-base md:text-lg font-black uppercase italic tracking-tight text-white leading-tight">
        {title}
      </h1>
    </div>
  );

  const logout = (
    <button
      onClick={onLogout}
      className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-800/80 hover:bg-zinc-700 border border-white/5 text-zinc-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all"
    >
      <LogOut className="w-3 h-3" />
      <span className="hidden sm:inline">Logout</span>
    </button>
  );

  return (
    <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-3.5 flex items-center justify-between">
      {onBack ? (
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-zinc-800/80 hover:bg-zinc-700 border border-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          {heading}
        </div>
      ) : heading}
      {onBack ? logout : <div className="flex items-center gap-2">{logout}</div>}
    </header>
  );
}
