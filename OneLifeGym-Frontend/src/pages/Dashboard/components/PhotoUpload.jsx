import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, ImagePlus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import SheetModal from '@/components/ui/SheetModal';
import { savePhoto } from '@/api/managerPhotos';
import { formatDate } from '@/utils/dates';

const maxSize = 3 * 1024 * 1024;

// Resize large phone captures before the existing 3 MB upload limit.
async function preparePhoto(file) {
  if (!file.type.startsWith('image/') || !file.size || file.size > 25 * 1024 * 1024) throw Error();
  if (file.size <= maxSize) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.87));
    if (!blob?.size || blob.size > maxSize) throw Error();
    return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
  } finally { bitmap.close(); }
}

export default function PhotoUpload({ member, scope, close, back }) {
  const client = useQueryClient();
  const camera = useRef(null);
  const gallery = useRef(null);
  const [preparing, setPreparing] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  const save = useMutation({
    mutationFn: () => savePhoto(member.selection, photo.file),
    retry: false,
    onSuccess: () => {
      toast.success('Member photo saved');
      close();
    },
    onSettled: () => {
      for (const key of [['managerPhotos', scope], ['dashboard', 'expiredSubscriptions', scope], ['dashboard', 'expiringSoon', scope]]) {
        client.invalidateQueries({ queryKey: key });
      }
    }
  });
  const busy = preparing || save.isPending;
  const stale = [403, 409].includes(save.error?.response?.status);
  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPreparing(true);
    setError('');
    save.reset();
    setPhoto(null);
    try {
      const prepared = await preparePhoto(file);
      setPhoto({ file: prepared, url: URL.createObjectURL(prepared) });
    } catch {
      setError('Could not prepare this image. Try a JPEG or PNG up to 3 MB.');
    } finally { setPreparing(false); }
  }
  const picker = 'staff-secondary flex min-h-11 items-center justify-center gap-2 text-sm disabled:opacity-50';
  return (
    <SheetModal title="Add member photo" onClose={close} closeDisabled={busy} lockScroll>
      <div className="overflow-y-auto p-4 text-center sm:p-5">
        <h3 className="font-semibold wrap-anywhere">{member.name}</h3>
        <p className="mt-1 text-[13px] tabular-nums">{member.mobile || 'Mobile unavailable'} · DOB {formatDate(member.dob, 'unavailable')}</p>
        <div className="mx-auto my-4 grid size-32 place-items-center overflow-hidden rounded-full bg-(--control) sm:size-40">
          {photo ? <img src={photo.url} alt="Profile photo preview" className="size-full object-cover"
            onError={() => { setPhoto(null); setError('Unable to preview this photo. Try a JPEG or PNG.'); }} />
            : preparing ? <span role="status" className="text-xs">Preparing…</span> : <Camera size={34} aria-hidden="true" />}
        </div>
        <p className="mb-3 text-sm text-(--muted)">Ask the member’s permission first. Only an admin can replace a saved photo.</p>
        <input type="file" ref={camera} accept="image/*" capture="environment" hidden onChange={choose} />
        <input type="file" ref={gallery} accept="image/*" hidden onChange={choose} />
        <div className="grid grid-cols-2 gap-2">
          <button className={picker} disabled={busy || stale} onClick={() => camera.current.click()}><Camera size={17} />Take photo</button>
          <button className={picker} disabled={busy || stale} onClick={() => gallery.current.click()}><ImagePlus size={17} />Upload photo</button>
        </div>
        {(error || save.isError) && <p role="alert" className="mt-3 text-sm text-red-600">
          {error || save.error?.response?.data?.message || 'Could not save the photo. Search again to check the profile.'}
        </p>}
      </div>
      <div className="flex shrink-0 gap-3 border-t border-(--edge) p-4 text-sm">
        <button className="staff-secondary min-h-11 px-5" disabled={busy} onClick={back}>Back</button>
        <button className="staff-primary min-h-11 flex-1 disabled:opacity-50" disabled={!photo || busy || stale} onClick={() => save.mutate()}>
          {save.isPending ? 'Saving…' : 'Save photo'}
        </button>
      </div>
    </SheetModal>
  );
}
