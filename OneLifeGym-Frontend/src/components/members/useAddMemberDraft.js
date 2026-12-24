import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useUser } from '@/app/context/useUser';

const DRAFT_DURATION = 10_000;

export default function useAddMemberDraft() {
  const { scope } = useUser();
  const { pathname } = useLocation();
  const owner = JSON.stringify([scope?.account, scope?.gym, scope?.role]);
  const nextId = useRef(0);
  const [draft, setDraft] = useState(null);
  const activeDraft = draft?.owner === owner ? draft : null;

  useLayoutEffect(() => {
    const expiresAt = performance.now() + DRAFT_DURATION;
    setDraft(current => {
      if (!current || current.owner !== owner) return null;
      if (current.expiresAt === null && current.pathname !== pathname) return { ...current, expiresAt };
      return current;
    });
  }, [owner, pathname]);

  useEffect(() => {
    if (!activeDraft || activeDraft.expiresAt === null) return;
    const timer = setTimeout(() => setDraft(current => current === activeDraft ? null : current),
      Math.max(0, activeDraft.expiresAt - performance.now()));
    return () => clearTimeout(timer);
  }, [activeDraft]);

  function openAddMember() {
    const now = performance.now();
    const id = ++nextId.current;
    setDraft(current => {
      const canResume = current?.owner === owner && (current.expiresAt === null || current.expiresAt > now);
      return { id: canResume ? current.id : id, owner, pathname, expiresAt: null };
    });
  }

  function closeAddMember() {
    const expiresAt = performance.now() + DRAFT_DURATION;
    setDraft(current => current && current.id === activeDraft?.id ? { ...current, expiresAt } : current);
  }

  function clearAddMember() {
    setDraft(current => current && current.id === activeDraft?.id ? null : current);
  }

  return {
    openAddMember,
    draftId: activeDraft?.id,
    isOpen: activeDraft?.pathname === pathname && activeDraft.expiresAt === null,
    closeAddMember,
    clearAddMember,
  };
}
