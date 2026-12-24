import { useEffect, useMemo, useState } from "react";
import { exercises } from "@/utils/workoutGuide/catalog";
import { useGuidePageMeta } from "@/utils/workoutGuide/useGuidePageMeta";
import { filterExercises } from "./utils/filterExercises";
import GuideIntroduction from "./components/GuideIntroduction";
import ExerciseFilters from "./components/ExerciseFilters";
import ExerciseResults from "./components/ExerciseResults";
import GuideCredits from "./components/GuideCredits";

const PAGE_SIZE = 24;

export default function WorkoutGuideIndex() {
  useGuidePageMeta("Workout Guide");
  const [filters, setFilters] = useState({ search: "", muscle: "", equipment: "", withSteps: false });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const results = useMemo(() => filterExercises(exercises, filters), [filters]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function updateFilter(field, value) {
    setFilters((previous) => ({ ...previous, [field]: value }));
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-400/30">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-8 sm:pb-20 sm:pt-7 lg:px-10">
        <GuideIntroduction />

        <ExerciseFilters filters={filters} onChange={updateFilter} />
        <ExerciseResults
          results={results}
          visibleCount={visibleCount}
          onLoadMore={() => setVisibleCount((count) => count + PAGE_SIZE)}
        />
        <GuideCredits />
      </div>
    </main>
  );
}
