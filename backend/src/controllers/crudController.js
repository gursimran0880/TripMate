import { AppError } from '../utils/AppError.js';
import { db, unwrap } from './db.js';

// Generates list/create/update/delete handlers for a user-owned table.
// Used for "trips" and "saved_places" so we don't repeat the same code twice.
export function crudController(table, { orderBy = 'created_at', ascending = false } = {}) {
  return {
    async list(req, res) {
      let query = db().from(table).select('*').eq('user_id', req.user.id).order(orderBy, { ascending });
      // Optional simple equality filters, e.g. ?status=upcoming or ?category=hotels
      for (const [key, value] of Object.entries(req.valid?.query || {})) query = query.eq(key, value);
      res.json({ items: unwrap(await query) });
    },

    async get(req, res) {
      const item = unwrap(await db().from(table).select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle());
      if (!item) throw new AppError('Not found', 404);
      res.json({ item });
    },

    async create(req, res) {
      const item = unwrap(await db().from(table).insert({ ...req.valid.body, user_id: req.user.id }).select().single());
      res.status(201).json({ item });
    },

    async update(req, res) {
      const item = unwrap(
        await db()
          .from(table)
          .update(req.valid.body)
          .eq('id', req.params.id)
          .eq('user_id', req.user.id)
          .select()
          .maybeSingle(),
      );
      if (!item) throw new AppError('Not found', 404);
      res.json({ item });
    },

    async remove(req, res) {
      unwrap(await db().from(table).delete().eq('id', req.params.id).eq('user_id', req.user.id));
      res.status(204).end();
    },
  };
}
