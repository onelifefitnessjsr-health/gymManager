import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { ModalFooter } from '@/components/ui/Modal';
import SheetModal from '@/components/ui/SheetModal';
import Button from '@/components/ui/Button';
import { assetUrl } from '@/api/client';
import { updateMember } from '@/api/members';
import ProfileImagePicker from './ProfileImagePicker';
import MemberDetailsFields from './MemberDetailsFields';
import { useUser } from '@/app/context/useUser';

const maxPhotoBytes = 3 * 1024 * 1024;

function MemberEditor({ member, onClose, onSave, onUnavailable }) {
  const { user } = useUser();
  const [consent, setConsent] = useState(Boolean(member.whatsappOptIn));
  const [form, setForm] = useState(member);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imageError, setImageError] = useState('');
  const [loading, setLoading] = useState(false);
  const photoInput = useRef(null);

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function changeField({ target: { name, value } }) {
    if (name === 'phone_number') setConsent(false);
    setForm(previous => ({
      ...previous,
      [name]: name === 'phone_number' ? value.replace(/\D/g, '').slice(0, 10) : value,
    }));
  }

  function changePhoto(event) {
    const file = event.target.files[0];
    setPreview(null);
    if (file && (!file.type.startsWith('image/') || !file.size || file.size > maxPhotoBytes)) {
      setPhoto(null);
      setImageError('Choose an image up to 3 MB.');
      event.target.value = '';
      return;
    }
    setImageError('');
    setPhoto(file || null);
  }

  async function save(event) {
    event.preventDefault();
    if (loading || imageError) return;
    const fields = new FormData(event.currentTarget);
    if (user.role === 'admin') fields.set('whatsappConsent', consent ? 'yes' : 'no');
    fields.delete('image');
    if (photo) fields.set('image', photo);
    if (member.is_approved === false) fields.set('pendingOnly', 'true');
    if (member.updatedAt) fields.set('expectedUpdate', member.updatedAt);

    setLoading(true);
    try {
      const data = await updateMember(member._id, fields);
      toast.success('Member updated successfully');
      onSave?.(data.member);
      onClose();
    } catch (error) {
      if ([401, 403, 404].includes(error.response?.status)) onUnavailable?.();
      if (error.response?.data?.field === 'image') setImageError(error.response.data.message);
      else toast.error(error.response?.data?.message || 'Failed to update member');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SheetModal title="Edit Member" onClose={() => !loading && onClose()}>
      <form className="flex h-full flex-col overflow-hidden" onSubmit={save}>
        <div className="custom-scrollbar space-y-4 overflow-y-auto p-6">
          <ProfileImagePicker
            previewUrl={preview || (member.image ? assetUrl(member.image) : null)}
            name={form.name} error={imageError} disabled={loading} onChange={changePhoto}
            inputRef={photoInput}
          />
          {(photo || imageError) && (
            <button type="button" disabled={loading} className="mx-auto block text-sm underline" onClick={() => {
              photoInput.current.value = '';
              setPhoto(null);
              setPreview(null);
              setImageError('');
            }}>Discard new photo</button>
          )}
          {member.serial_no && <p className="text-sm text-zinc-600"><strong>Member ID</strong> {member.serial_no}</p>}
          <MemberDetailsFields values={form} onChange={changeField}/>
          {user.role === 'admin' && form.phone_number?.length === 10 && (
            <label className="flex items-start gap-2 py-2 text-sm text-zinc-700">
              <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="size-5 shrink-0"/>
              Member agreed to WhatsApp confirmations, invoices and expiry notices at this number. Uncheck to stop them.
            </label>
          )}
        </div>
        <ModalFooter>
          <Button type="submit" disabled={loading || !!imageError}>
            {loading ? 'Saving…' : 'Save Changes'}
          </Button>
          <Button variant="secondary" type="button" onClick={onClose} disabled={loading}>Cancel</Button>
        </ModalFooter>
      </form>
    </SheetModal>
  );
}

export default function EditMemberModal({ isOpen, member, ...props }) {
  return isOpen && member ? <MemberEditor key={member._id} member={member} {...props}/> : null;
}
