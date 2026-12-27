import { randomUUID } from 'node:crypto';
import { tripForPhoto } from '../services/photoSort.js';
import { AppError } from '../utils/AppError.js';
import { db, unwrap } from './db.js';

// Image files live in a private Supabase Storage bucket at <user id>/<photo id>.jpg.
// The browser uploads straight to storage with a one-time link, so files never pass through this server.
const BUCKET = 'trip-photos';
const LINK_SECONDS = 60 * 60;
const bucket = () => db().storage.from(BUCKET);
const filePath = (userId, id) => `${userId}/${id}.jpg`;
const thumbPath = (userId, id) => `${userId}/${id}-thumb.jpg`;

const loadTrips = async (userId) =>
  unwrap(await db().from('trips').select('id, start_date, end_date, status').eq('user_id', userId));

function assertOwnTrips(tripIds, trips) {
  const own = new Set(trips.map((t) => t.id));
  if (tripIds.some((id) => id && !own.has(id))) throw new AppError('Trip not found', 404);
}

async function withUrls(userId, photos) {
  if (!photos.length) return [];
  const paths = photos.flatMap((p) => [filePath(userId, p.id), thumbPath(userId, p.id)]);
  const signed = unwrap(await bucket().createSignedUrls(paths, LINK_SECONDS));
  const urls = new Map(signed.map((s) => [s.path, s.signedUrl]));
  return photos.map((p) => ({ ...p, url: urls.get(filePath(userId, p.id)), thumbUrl: urls.get(thumbPath(userId, p.id)) }));
}

// GET /api/photos?trip_id=
export async function list(req, res) {
  let query = db().from('trip_photos').select('*').eq('user_id', req.user.id);
  if (req.valid.query.trip_id) query = query.eq('trip_id', req.valid.query.trip_id);
  const photos = unwrap(await query.order('taken_at', { ascending: true, nullsFirst: false }).order('created_at').limit(1000));
  res.json({ photos: await withUrls(req.user.id, photos) });
}

// POST /api/photos/uploads { count } -> one-time upload links
export async function createUploads(req, res) {
  const uploads = await Promise.all(
    Array.from({ length: req.valid.body.count }, async () => {
      const id = randomUUID();
      const [full, thumb] = await Promise.all([
        bucket().createSignedUploadUrl(filePath(req.user.id, id)),
        bucket().createSignedUploadUrl(thumbPath(req.user.id, id)),
      ]);
      const pick = ({ path, token }) => ({ path, token });
      return { id, full: pick(unwrap(full)), thumb: pick(unwrap(thumb)) };
    }),
  );
  res.status(201).json({ bucket: BUCKET, uploads });
}

// POST /api/photos { photos } -> record uploaded files; photos without a trip_id are sorted by date
export async function create(req, res) {
  const { photos } = req.valid.body;
  const trips = await loadTrips(req.user.id);
  assertOwnTrips(photos.map((p) => p.trip_id), trips);
  const rows = photos.map((p) => ({
    ...p,
    user_id: req.user.id,
    taken_at: p.taken_at ?? null,
    trip_id: p.trip_id === undefined ? tripForPhoto(p.taken_at, trips) : p.trip_id,
  }));
  const saved = unwrap(await db().from('trip_photos').insert(rows).select());
  res.status(201).json({ photos: await withUrls(req.user.id, saved) });
}

// POST /api/photos/auto-sort -> file every unsorted photo whose date falls inside a trip
export async function autoSort(req, res) {
  const [trips, unsorted] = await Promise.all([
    loadTrips(req.user.id),
    db().from('trip_photos').select('id, taken_at').eq('user_id', req.user.id).is('trip_id', null).not('taken_at', 'is', null).then(unwrap),
  ]);
  const byTrip = Map.groupBy(unsorted, (p) => tripForPhoto(p.taken_at, trips));
  byTrip.delete(null);
  let sorted = 0;
  for (const [tripId, photos] of byTrip) {
    const ids = photos.map((p) => p.id);
    unwrap(await db().from('trip_photos').update({ trip_id: tripId }).eq('user_id', req.user.id).in('id', ids));
    sorted += ids.length;
  }
  res.json({ sorted });
}

// POST /api/photos/move { ids, trip_id } (trip_id null = unsorted)
export async function move(req, res) {
  const { ids, trip_id } = req.valid.body;
  if (trip_id) assertOwnTrips([trip_id], await loadTrips(req.user.id));
  unwrap(await db().from('trip_photos').update({ trip_id }).eq('user_id', req.user.id).in('id', ids));
  res.status(204).end();
}

// PATCH /api/photos/:id { caption }
export async function update(req, res) {
  const photo = unwrap(
    await db().from('trip_photos').update(req.valid.body).eq('id', req.params.id).eq('user_id', req.user.id).select().maybeSingle(),
  );
  if (!photo) throw new AppError('Photo not found', 404);
  res.json({ photo });
}

// POST /api/photos/delete { ids }
export async function remove(req, res) {
  const deleted = unwrap(
    await db().from('trip_photos').delete().eq('user_id', req.user.id).in('id', req.valid.body.ids).select('id'),
  );
  if (deleted.length) {
    unwrap(await bucket().remove(deleted.flatMap((p) => [filePath(req.user.id, p.id), thumbPath(req.user.id, p.id)])));
  }
  res.status(204).end();
}
