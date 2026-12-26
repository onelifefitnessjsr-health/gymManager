// "Add New Member" sheet: member details plus a required first subscription.
import { refreshMemberData } from '@/api/memberCache';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import SheetModal from '@/components/ui/SheetModal';
import { SheetField as Field } from '@/components/ui/SheetForm';
import MemberDetailsFields from './MemberDetailsFields';
import PaymentFields from '@/components/subscriptions/PaymentFields';
import PlanFields from '@/components/subscriptions/PlanFields';
import { addMember } from '@/api/members';

const INITIAL_FORM = {};
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const SectionTitle = ({ children }) => (
  <h3 className="mb-3 text-sm font-bold text-(--foreground)">{children}</h3>
);

export default function AddMemberModal({ isOpen, onClose, onSaved }) {
  const client = useQueryClient();
  const [form, setForm]             = useState(INITIAL_FORM);
  const [image, setImage]           = useState(null);
  const [imageError, setImageError] = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);
  const photoInput = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone_number') {
      setForm((p) => ({ ...p, phone_number: value.replace(/\D/g, '').slice(0, 10) }));
      return;
    }
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (error?.field === 'image') setError(null);
    if (!file) { setImage(null); setImageError(''); return; }
    if (!file.type.startsWith('image/') || !file.size || file.size > MAX_IMAGE_BYTES) {
      setImageError('Choose a valid image up to 3 MB, or remove the photo.');
      setImage(null);
    } else {
      setImageError('');
      setImage(file);
    }
  };

  const removePhoto = () => {
    photoInput.current.value = '';
    setImage(null);
    setImageError('');
    if (error?.field === 'image') setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (imageError || loading) return;
    setError(null);
    setLoading(true);

    try {
      const fd = new FormData(e.currentTarget);
      if (image) fd.append('image', image);

      const data = await addMember(fd);

      if (data.success) {
        refreshMemberData(client);
        toast.success('Member and subscription added!');
        onSaved();
      }
    } catch (err) {
      const response = err.response?.data;
      if (err.response?.status === 409) client.invalidateQueries({ queryKey: ['plans'] });
      setError({
        field: response?.field,
        message: response?.message || (err.response
          ? 'The server could not finish saving. Check the member list before retrying.'
          : 'Could not reach the server to confirm the save. Check the member list before retrying.'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SheetModal
      title="Add New Member"
      isOpen={isOpen}
      onClose={onClose}
      closeDisabled={loading}
      lockScroll
      maxWidthClassName="sm:max-w-xl"
      maxHeightClassName="max-h-[calc(100dvh-1.5rem)] sm:max-h-[88dvh]"
      panelClassName="[--panel:#1c1c1c] [--edge:#3b3b3b] [--staff-field-surface:#2c2c2c] [--staff-field-border:#6b6b6b]"
      titleClassName="text-xl font-bold text-(--foreground) sm:text-2xl"
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 sm:py-5">

          <section>
            <SectionTitle>Member details</SectionTitle>
            <MemberDetailsFields values={form} onChange={handleChange} compact/>
            <div className="mt-4 space-y-2">
              <Field label="Profile photo (optional)">
                <input
                  ref={photoInput}
                  type="file" accept="image/*"
                  onChange={handleImage} disabled={loading}
                  aria-invalid={imageError || error?.field === 'image' ? true : undefined}
                  className="block min-h-11 w-full cursor-pointer rounded-[10px] border border-(--staff-field-border) bg-(--staff-field-surface) p-1.5 text-sm text-(--muted) file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-(--edge) file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-(--foreground) hover:file:bg-neutral-600"
                />
              </Field>
              {imageError && <p role="alert" className="text-red-700 text-sm">{imageError}</p>}
              {(image || imageError) && (
                <button type="button" onClick={removePhoto} disabled={loading}
                  className="text-sm font-medium text-zinc-700 underline underline-offset-2">
                  Remove photo
                </button>
              )}
            </div>
          </section>

          <section className="border-t border-(--edge) pt-5">
            <SectionTitle>First subscription</SectionTitle>
            <PlanFields firstMembership/>
            <div className="mt-3"><PaymentFields isNewMember/></div>
            <p className="mt-3 text-xs text-(--muted)">Add the member after receiving the full payment.</p>
          </section>

        </div>

        {error && (
          <div role="alert" className="shrink-0 space-y-1 border-t border-red-100 bg-red-50 px-5 py-3 text-sm text-red-800">
            <p>{error.message}</p>
            {error.field === 'image' && (image || imageError) && (
              <button type="button" onClick={removePhoto} className="font-semibold underline underline-offset-2">Remove photo and continue</button>
            )}
          </div>
        )}

        <div className="flex shrink-0 gap-2 border-t border-(--edge) bg-(--panel) px-4 py-3 sm:justify-end sm:px-5">
          <button
            type="button"
            disabled={loading} onClick={onClose}
            className="staff-secondary min-h-11 flex-1 px-4 text-sm disabled:opacity-50 sm:flex-none"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !!imageError}
            className="staff-primary min-h-11 flex-1 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            {loading ? 'Saving…' : 'Add Member'}
          </button>
        </div>
      </form>
    </SheetModal>
  );
}
