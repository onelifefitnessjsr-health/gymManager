import { useEffect, useState } from 'react';

// The same normalized search on either screen shares a cache entry.
// Keep the text responsive, but never display matches for an older term.
export function useMemberSearch() {
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const normalized = input.trim().toLowerCase();
  const waiting = normalized !== term;

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setTerm(normalized), 350);
    return () => clearTimeout(timer);
  }, [normalized, waiting]);

  function change(value) {
    setInput(value);
    setPage(1);
    if (!value.trim()) setTerm('');
  }

  function submit(event) {
    event.preventDefault();
    setTerm(normalized);
    setPage(1);
  }

  return { input, term, waiting, change, submit, page, setPage };
}
