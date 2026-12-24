import { Search, SlidersHorizontal } from "lucide-react";
import { equipmentOptions, muscleOptions } from "@/utils/workoutGuide/catalog";

export default function ExerciseFilters({ filters, onChange }) {
  const { search, muscle, equipment, withSteps } = filters;

  return (
    <section className="mt-10 rounded-[1.5rem] border border-white/10 bg-zinc-900/40 p-4 sm:mt-14 sm:p-6" aria-label="Filter exercises">
      <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 sm:tracking-[0.2em]">
        <SlidersHorizontal size={17} /> Find a movement
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="relative">
          <span className="sr-only">Search exercises</span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={search}
            onChange={(event) => onChange("search", event.target.value)}
            placeholder="Search exercises"
            className="h-12 w-full rounded-xl border border-white/10 bg-zinc-950 pl-11 pr-4 text-base text-white outline-none placeholder:text-zinc-600 focus:border-emerald-400/60 sm:text-sm"
          />
        </label>
        <label>
          <span className="sr-only">Filter by muscle</span>
          <select
            value={muscle}
            onChange={(event) => onChange("muscle", event.target.value)}
            className="h-12 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 text-base text-white outline-none focus:border-emerald-400/60 sm:text-sm"
          >
            <option value="">All muscles</option>
            {muscleOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by equipment</span>
          <select
            value={equipment}
            onChange={(event) => onChange("equipment", event.target.value)}
            className="h-12 w-full rounded-xl border border-white/10 bg-zinc-950 px-4 text-base text-white outline-none focus:border-emerald-400/60 sm:text-sm"
          >
            <option value="">All equipment</option>
            {equipmentOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <label className="mt-5 inline-flex cursor-pointer items-center gap-3 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={withSteps}
          onChange={(event) => onChange("withSteps", event.target.checked)}
          className="h-4 w-4 accent-emerald-400"
        />
        Show only exercises with instructions
      </label>
    </section>
  );
}
