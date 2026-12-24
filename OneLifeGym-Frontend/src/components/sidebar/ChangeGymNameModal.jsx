import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { updateGymName } from '@/api/gym';
import { useUser } from '@/app/context/useUser';
import { FormField, Input } from '@/components/ui/FormField';
import SidebarFormDialog from './SidebarFormDialog';

export default function ChangeGymNameModal({ onClose, currentGymName = '' }) {
  const [gymName, setGymName] = useState(currentGymName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user, updateUser } = useUser();
  const newName = gymName.trim();
  const canSave = Boolean(newName && newName !== currentGymName);

  async function submit(event) {
    event.preventDefault();
    if (loading || !canSave) return;
    setLoading(true);
    setError('');
    try {
      const data = await updateGymName(newName);
      if (!data.success) {
        setError(data.message || 'Failed to update gym name.');
        return;
      }
      updateUser({ ...user, gym_name: newName });
      toast.success('Gym name updated successfully!');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update gym name.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SidebarFormDialog title="Change Gym Name" onClose={onClose} onSubmit={submit}
      busy={loading} submitDisabled={!canSave} error={error}
      submitLabel={loading ? 'Updating…' : 'Update Gym Name'}>
      <FormField label="Current Gym Name" htmlFor="current-gym-name">
        <Input id="current-gym-name" value={currentGymName || 'No gym name set'} disabled/>
      </FormField>
      <FormField label="New Gym Name" htmlFor="new-gym-name">
        <Input id="new-gym-name" value={gymName} onChange={event => setGymName(event.target.value)}
          placeholder="Enter new gym name" required disabled={loading} maxLength={50}/>
      </FormField>
    </SidebarFormDialog>
  );
}
