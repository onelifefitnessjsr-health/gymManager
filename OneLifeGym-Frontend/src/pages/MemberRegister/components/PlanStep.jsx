import { priceText, termText } from "@/utils/plans";
import { motion } from "motion/react";
import { ArrowUpRight, ArrowLeft } from "lucide-react";

const planOptionClass = "rounded-xl border border-(--line) bg-[#1c1d20] text-left hover:border-(--gold) aria-pressed:border-(--gold) aria-pressed:bg-[#2b2614]";

export default function PlanStep({ plans, query, selectedPlan, onSelect, loading, onConfirm, onBack }) {
  const skipped = selectedPlan === "skip";
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
    >
      {loading ? (
        <div role="status" className="flex flex-col items-center justify-center gap-4 py-16 text-(--muted)">
          <div className="size-10 animate-spin rounded-full border-2 border-(--line) border-t-(--gold) motion-reduce:animate-none" />
          <p>Submitting your registration…</p>
        </div>
      ) : (
        <>
          {selectedPlan && !skipped && !plans.some(p => selectedPlan._id === p._id && selectedPlan.version === p.version) &&
            <p role="alert" className="mb-3 text-(--gold)">Plans changed. Select a current plan or skip this step.</p>}
          {query.isLoading && <p className="text-(--muted)">Loading plans…</p>}
          {query.isError && <p role="alert" className="text-(--muted)">
            Unable to load plans. <button type="button" onClick={() => query.refetch()} className="min-h-11 px-2 text-(--gold) underline">Retry</button>
          </p>}
          {!plans.length && query.isSuccess && <p className="text-(--muted)">No online plans yet. You can still register below.</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {plans.map((p) => {
              const isSelected = selectedPlan && !skipped && selectedPlan._id === p._id && selectedPlan.version === p.version;
              return (
                <button key={p._id} type="button" aria-pressed={Boolean(isSelected)} onClick={() => onSelect(p)}
                  className={`${planOptionClass} flex min-w-0 flex-col gap-1 p-4 [overflow-wrap:anywhere]`}
                >
                  <span className="text-lg font-semibold">{p.name}</span>
                  <strong className="text-2xl font-semibold">{priceText(p.price)}</strong>
                  <span className="text-sm text-(--gold)">{termText(p)}</span>
                  {p.description && <span className="mt-1 text-sm whitespace-pre-line text-(--muted)">{p.description}</span>}
                </button>
              );
            })}
          </div>

          {/* Skip plan option */}
          <button type="button" aria-pressed={skipped}
            onClick={() => onSelect("skip")}
            className={`${planOptionClass} group mt-3 flex w-full items-center justify-between gap-3 p-4`}
          >
            <div>
              <p className="font-semibold">
                Not sure yet?
              </p>
              <p className="mt-1 text-sm text-(--muted)">
                Skip for now — the gym owner will assign your plan and pricing after reviewing your registration.
              </p>
            </div>
            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border border-(--muted) group-aria-pressed:border-[5px] group-aria-pressed:border-(--gold)" />
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={!skipped && !plans.some(p => selectedPlan?._id === p._id && selectedPlan.version === p.version)}
            className="life-btn mt-5 w-full"
          >
            Complete Registration
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>

          <button type="button" onClick={onBack} className="life-page-back mt-2 w-full justify-center"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to details
          </button>
        </>
      )}
    </motion.div>
  );
}
