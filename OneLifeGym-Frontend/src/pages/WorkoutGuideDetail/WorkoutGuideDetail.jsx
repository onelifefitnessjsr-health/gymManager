import { useEffect } from "react";
import ExerciseOverview from "./components/ExerciseOverview";
import { Link, useParams } from "react-router-dom";
import ExerciseFramePlayer from "./components/ExerciseFramePlayer";
import { exerciseBySlug } from "@/utils/workoutGuide/catalog";
import { useGuidePageMeta } from "@/utils/workoutGuide/useGuidePageMeta";
import gymConfig from "@/config/gym.config";
import ExerciseInstructions from "./components/ExerciseInstructions";

export default function WorkoutGuideDetail() {
  const { slug } = useParams();
  const exercise = exerciseBySlug.get(slug);
  useGuidePageMeta(exercise?.name || "Exercise Not Found");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!exercise) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 text-center text-white">
        <h1 className="text-3xl font-black uppercase">Exercise not found</h1>
        <Link to="/workout-guide" className="mt-6 text-sm text-emerald-300 underline underline-offset-4">
          Browse the workout guide
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-400/30">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-8 sm:pb-20 sm:pt-7 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5 sm:pb-6">
          <Link to="/" className="text-base font-black uppercase italic tracking-[0.1em] text-white sm:text-xl sm:tracking-[0.15em]">
            {gymConfig.name}
          </Link>
          <Link to="/workout-guide" className="rounded-full border border-white/10 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-400 transition hover:text-white sm:px-4 sm:tracking-[0.2em]">
            Workout guide
          </Link>
        </header>

        <section className="mt-8 grid gap-8 sm:mt-10 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <ExerciseFramePlayer key={exercise.slug} name={exercise.name} frames={exercise.frames} />
          </div>

          <div>
            <ExerciseOverview exercise={exercise} />
            <ExerciseInstructions exercise={exercise} />
          </div>
        </section>

      </div>
    </main>
  );
}
