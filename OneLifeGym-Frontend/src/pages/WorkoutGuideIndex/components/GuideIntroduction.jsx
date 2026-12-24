import { Link } from "react-router-dom";
import gymConfig from "@/config/gym.config";
import { exercises } from "@/utils/workoutGuide/catalog";

const guidesWithSteps = exercises.filter((exercise) => exercise.steps.length > 0).length;

export default function GuideIntroduction() {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5 sm:pb-6">
        <Link to="/" className="text-base font-black uppercase italic tracking-[0.1em] text-white sm:text-xl sm:tracking-[0.15em]">
          {gymConfig.name}
        </Link>
        <span className="rounded-full border border-white/10 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-zinc-400 sm:px-4 sm:tracking-[0.2em]">
          Workout guide
        </span>
      </header>

      <aside className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-amber-300/25 bg-amber-300/5 px-4 py-3 text-sm leading-6 text-amber-100 sm:mt-6" aria-label="Workout guide beta notice">
        <span className="rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-zinc-950">Beta</span>
        <p>Some exercises have visuals only; written instructions are not available for every movement yet.</p>
      </aside>

      <section className="mt-9 sm:mt-12">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300 sm:text-xs sm:tracking-[0.3em]">
          Move with purpose
        </p>
        <h1 className="mt-3 text-[clamp(2.5rem,9vw,3.25rem)] font-black uppercase italic leading-[0.95] tracking-tight sm:mt-4 sm:text-7xl lg:text-[5rem] xl:text-8xl">
          Workout<span className="block lg:inline"> Guide</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-zinc-400 sm:mt-7 sm:text-base sm:leading-8">
          Explore exercises by muscle or equipment. Open a movement to see its three-frame demonstration and available instructions.
        </p>
        <div className="mt-6 flex flex-nowrap items-center gap-2 text-[11px] font-bold uppercase text-zinc-300 sm:mt-8 sm:gap-3 sm:text-xs sm:tracking-[0.14em]">
          <span className="whitespace-nowrap rounded-full border border-white/10 px-2 py-2 min-[440px]:px-3 sm:px-4">
            {exercises.length}<span className="min-[440px]:hidden"> exercises</span><span className="hidden min-[440px]:inline"> visual exercises</span>
          </span>
          <span className="whitespace-nowrap rounded-full border border-white/10 px-2 py-2 min-[440px]:px-3 sm:px-4">
            {guidesWithSteps}<span className="min-[440px]:hidden"> step guides</span><span className="hidden min-[440px]:inline"> step-by-step guides</span>
          </span>
        </div>
      </section>
    </>
  );
}
