// Only announce that the queue changed. Never broadcast member data or IDs.
const listeners = new Map();

export function watchApprovals(gymId, notify) {
  const key = String(gymId);
  const group = listeners.get(key) ?? new Set();
  group.add(notify);
  listeners.set(key, group);
  return () => {
    group.delete(notify);
    if (!group.size) listeners.delete(key);
  };
}

export function approvalsChanged(gymId) {
  for (const notify of listeners.get(String(gymId)) ?? []) {
    try { notify(); } catch { /* A disconnected listener cannot undo a completed approval. */ }
  }
}
