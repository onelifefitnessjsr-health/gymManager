import apiClient from './client';

export const photoProgress = signal => apiClient.get('/member/photos/progress', { signal }).then(r => r.data);
export const searchPhotos = (name, signal) =>
  apiClient.post('/member/photos/search', { name }, { signal }).then(r => r.data);

export function savePhoto(selection, file) {
  const data = new FormData();
  data.set('selection', selection);
  data.set('image', file, file.name);
  return apiClient.post('/member/photos/add', data);
}
