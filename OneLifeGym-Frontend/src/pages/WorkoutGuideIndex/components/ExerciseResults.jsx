import ExerciseCard from "./ExerciseCard";

export default function ExerciseResults({ results, visibleCount, onLoadMore }) {
  const visibleExercises = results.slice(0, visibleCount);

  return (
    <section className="mt-10" aria-live="polite">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">Exercises</h2>
        <p className="text-xs font-semibold text-zinc-500">
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
      </div>
      {results.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleExercises.map((exercise) => <ExerciseCard key={exercise.id} exercise={exercise} />)}
          </div>
          {visibleCount < results.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={onLoadMore}
                className="rounded-full border border-white/20 px-7 py-3 text-xs font-black uppercase tracking-[0.2em] text-white transition hover:border-emerald-300 hover:text-emerald-300"
              >
                Load more
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-10 text-center">
          <p className="text-lg font-bold">No exercises found</p>
          <p className="mt-2 text-sm text-zinc-400">Try another search or change the filters.</p>
        </div>
      )}
    </section>
  );
}
