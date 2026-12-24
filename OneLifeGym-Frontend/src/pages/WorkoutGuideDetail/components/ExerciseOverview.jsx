import { Dumbbell, Target } from "lucide-react";

export default function ExerciseOverview({ exercise }) {
  const exerciseType = exercise.exerciseType.replaceAll("_", " ");

  return (
    <>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 sm:text-xs sm:tracking-[0.3em]">
        {exercise.primaryMuscle} / {exercise.equipment}
      </p>
      <h1 className="mt-3 break-words text-3xl font-black uppercase italic leading-tight tracking-tight sm:mt-4 sm:text-5xl lg:text-6xl">
        {exercise.name}
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-zinc-400 sm:mt-6 sm:text-base sm:leading-8">
        A three-frame visual guide for this {exerciseType} movement.
        {exercise.steps.length > 0 && " Follow the steps below as you practise the movement."}
      </p>

      <div className="mt-7 grid grid-cols-2 gap-2 sm:mt-9 sm:gap-3">
        <div className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900/60 p-3 sm:p-5">
          <Target size={19} className="text-emerald-300" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 sm:mt-5 sm:tracking-[0.23em]">Primary muscle</p>
          <p className="mt-1 break-words text-sm font-bold sm:text-lg">{exercise.primaryMuscle}</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900/60 p-3 sm:p-5">
          <Dumbbell size={19} className="text-emerald-300" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.08em] text-zinc-500 sm:mt-5 sm:tracking-[0.23em]">Equipment</p>
          <p className="mt-1 break-words text-sm font-bold sm:text-lg">{exercise.equipment}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="rounded-full border border-white/10 px-4 py-2 text-xs capitalize text-zinc-300">
          {exerciseType}
        </span>
        {exercise.difficulty && (
          <span className="rounded-full border border-white/10 px-4 py-2 text-xs capitalize text-zinc-300">
            {exercise.difficulty}
          </span>
        )}
        {exercise.secondaryMuscles.map((muscle) => (
          <span key={muscle} className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300">
            {muscle}
          </span>
        ))}
      </div>
    </>
  );
}
