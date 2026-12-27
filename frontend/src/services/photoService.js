import { supabase } from '../lib/supabase';
import { preparePhoto } from '../lib/photoFile';
import { api } from './api';

const BATCH = 5; // photos uploaded at the same time

async function uploadBatch(files, tripId) {
  // Prepare first, so an unreadable file doesn't use up an upload link
  const prepared = await Promise.allSettled(files.map(preparePhoto));
  const good = prepared.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  if (!good.length) return { photos: [], failed: files.length };

  const { bucket, uploads } = (await api.post('/photos/uploads', { count: good.length })).data;
  const storage = supabase.storage.from(bucket);
  const put = async ({ path, token }, blob) => {
    const { error } = await storage.uploadToSignedUrl(path, token, blob, { contentType: 'image/jpeg' });
    if (error) throw error;
  };
  const sent = await Promise.allSettled(
    good.map(async (p, i) => {
      await Promise.all([put(uploads[i].full, p.full), put(uploads[i].thumb, p.thumb)]);
      return { id: uploads[i].id, taken_at: p.takenAt, width: p.width, height: p.height, ...(tripId && { trip_id: tripId }) };
    }),
  );
  const rows = sent.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  const photos = rows.length ? (await api.post('/photos', { photos: rows })).data.photos : [];
  return { photos, failed: files.length - photos.length };
}

export const photoService = {
  list: async (tripId) => (await api.get('/photos', { params: { trip_id: tripId } })).data.photos,
  // Uploads in small batches. Without a tripId, the server sorts each photo by the date it was taken.
  upload: async (files, { tripId, onProgress }) => {
    const photos = [];
    let failed = 0;
    for (let i = 0; i < files.length; i += BATCH) {
      const batch = files.slice(i, i + BATCH);
      try {
        const result = await uploadBatch(batch, tripId);
        photos.push(...result.photos);
        failed += result.failed;
      } catch {
        failed += batch.length;
      }
      onProgress?.(Math.min(i + BATCH, files.length));
    }
    return { photos, failed };
  },
  autoSort: async () => (await api.post('/photos/auto-sort')).data.sorted,
  move: (ids, tripId) => api.post('/photos/move', { ids, trip_id: tripId }),
  caption: (id, caption) => api.patch(`/photos/${id}`, { caption }),
  remove: (ids) => api.post('/photos/delete', { ids }),
};
