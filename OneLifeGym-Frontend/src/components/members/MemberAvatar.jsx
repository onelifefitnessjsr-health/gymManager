import { useState } from 'react';
import { assetUrl } from '@/api/client';

export default function MemberAvatar({ image, name, large = false }) {
  const [failed, setFailed] = useState(null);
  const size = large ? 'w-24 h-24 text-2xl' : 'w-10 h-10 text-xs';
  if (image && image !== failed) {
    return (
      <img
        src={assetUrl(image)}
        onError={() => setFailed(image)}
        alt={name}
        className={size + ' rounded-full object-cover border border-gray-200 flex-shrink-0'}
      />
    );
  }
  const initials = name
    ? name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';
  return (
    <div className={size + ' rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0'}>
      <span className="font-bold text-gray-500">{initials}</span>
    </div>
  );
}
