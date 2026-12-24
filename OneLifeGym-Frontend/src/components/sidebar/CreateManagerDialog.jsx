import { useState } from 'react';
import { createManager } from '@/api/gym';
import { FormField, Input } from '@/components/ui/FormField';
import SidebarFormDialog from './SidebarFormDialog';

export default function CreateManagerDialog({ onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const { name, email, password, confirm } = Object.fromEntries(new FormData(event.currentTarget));
    if (!name.trim()) return setError('Enter the manager’s name.');
    if (password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      const result = await createManager({ name, email, password });
      setCreated(result.manager.email);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not confirm account creation. Check your connection and try signing in before retrying.');
    } finally { setBusy(false); }
  }

  return (
    <SidebarFormDialog
      title={created ? 'Manager created' : 'Create Manager'}
      onClose={onClose}
      onSubmit={created ? undefined : submit}
      busy={busy}
      error={error}
      submitLabel={busy ? 'Creating…' : 'Create Manager'}
    >
      {created ? (
        <div role="status" className="space-y-2">
          <p className="wrap-anywhere"><strong>{created}</strong> can now use Trainer Login with the password you set.</p>
          <p>No email was sent. Share the password privately. Log out before switching accounts.</p>
        </div>
      ) : <>
        <p className="text-zinc-600">Managers can onboard members, approve requests and check expiry dates. No invitation email will be sent.</p>
        <FormField label="Manager name" htmlFor="new-manager-name">
          <Input id="new-manager-name" name="name" required maxLength={100} autoComplete="off"/>
        </FormField>
        <FormField label="Manager email" htmlFor="new-manager-email">
          <Input id="new-manager-email" type="email" name="email" required maxLength={254} autoComplete="off"/>
        </FormField>
        <FormField label="Password (8 or more characters)" htmlFor="new-manager-password">
          <Input id="new-manager-password" type="password" name="password" required minLength={8} autoComplete="new-password"/>
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm-manager-password">
          <Input id="confirm-manager-password" type="password" name="confirm" required minLength={8} autoComplete="new-password"/>
        </FormField>
      </>}
    </SidebarFormDialog>
  );
}
