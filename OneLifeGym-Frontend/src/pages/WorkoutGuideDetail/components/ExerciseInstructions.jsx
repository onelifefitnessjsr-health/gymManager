import gymConfig from "@/config/gym.config";

export default function ExerciseInstructions({ exercise }) {
  return (
    <>
      <section className="mt-10 border-t border-white/10 pt-7 sm:mt-12 sm:pt-9">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">How to perform</h2>
          {exercise.steps.length > 0 && (
            <span className="text-xs font-semibold text-zinc-500">{exercise.steps.length} steps</span>
          )}
        </div>
        {exercise.steps.length > 0 ? (
          <ol className="mt-6 space-y-3">
            {exercise.steps.map((step, index) => (
              <li key={index} className="flex gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-4 sm:gap-5 sm:p-5">
                <span className="font-mono text-sm font-bold text-emerald-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-7 text-zinc-300">{step}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
            <p className="text-sm leading-7 text-zinc-300">
              Written instructions are not available for this exercise yet. Ask a trainer at {gymConfig.name} to demonstrate the movement and check your form.
            </p>
          </div>
        )}
      </section>

      {exercise.tips.length > 0 && (
        <section className="mt-10 rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-6">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-emerald-200">Form notes</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-zinc-300">
            {exercise.tips.map((tip, index) => <li key={index}>{tip}</li>)}
          </ul>
        </section>
      )}
    </>
  );
}
