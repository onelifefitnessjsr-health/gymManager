// Dashboard card listing the first 4 members of a list, with
// loading / error / empty states and a "Show all →" link.
//
// renderRight(item) draws the right-hand value of each row (a date, days left, …).

import { useState } from 'react';
import ExpiryDetails from './ExpiryDetails';

export default function StatusListCard({
  title, state, items, isLoading, isError, onRetry, errorText, empty, renderRight, onShowAll,
}) {
  const [selected, setSelected] = useState(null);
  return (
    <div data-state={state} className="dashboard-expiry min-w-0 w-full px-4 py-5 md:px-5 rounded-xl flex flex-col justify-between">
      <div className="rounded-lg flex flex-col flex-1">
        <h2 className="font-bold uppercase text-(--foreground) text-base sm:text-xl sm:leading-[1.95rem] mb-4 text-start">
          {title}
        </h2>
        {isLoading ? (
          <div className="animate-pulse flex flex-col gap-3 mt-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="h-4 bg-(--control) rounded w-1/2"></div>
                <div className="h-4 bg-(--control) rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <p role="alert" className="text-sm text-red-800">{errorText} <button type="button" onClick={() => onRetry()} className="underline">Retry</button></p>
        ) : items.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-center text-(--muted)">{empty}</div>
        ) : (
          <ul className="mb-2">
            {items.slice(0, 4).map((item, idx) => (
              <li key={idx}><button onClick={() => setSelected(item)} className="dashboard-expiry-row w-full text-left flex items-center justify-between gap-2 text-sm sm:text-[15px] sm:leading-6 font-medium text-(--foreground) mb-1">
                <span className="min-w-0 flex-1 truncate">
                  {item.name}
                  <span className="hidden text-xs text-(--muted) font-normal md:inline">
                    {" "}({item.subscriptions?.[0]?.plan || "N/A"})
                  </span>
                </span>
                {renderRight(item)}
              </button></li>
            ))}
          </ul>
        )}
      </div>
      <ExpiryDetails member={selected} onClose={() => setSelected(null)}/>
      {items.length > 0 && (
        <button
          className="text-[13px] leading-4 font-semibold text-(--accent) cursor-pointer hover:underline mt-auto ml-auto block"
          onClick={onShowAll}
        >
          Show all →
        </button>
      )}
    </div>
  );
}
