import { randomUUID } from 'node:crypto';
import { chatWithGemini } from '../services/geminiService.js';
import { db, unwrap } from './db.js';

const HISTORY_LIMIT = 20; // how many previous messages we send to Gemini for context

// POST /api/chat  { message, conversationId? }
export async function sendMessage(req, res) {
  const { message } = req.valid.body;
  const conversationId = req.valid.body.conversationId || randomUUID();
  const userId = req.user.id;

  // 1. Load recent history of this conversation for context
  const history = unwrap(
    await db()
      .from('chats')
      .select('role, content')
      .eq('user_id', userId)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(HISTORY_LIMIT),
  ).reverse();

  // 2. Ask Gemini
  const reply = await chatWithGemini(history, message);

  // 3. Save both messages
  unwrap(
    await db().from('chats').insert([
      { user_id: userId, conversation_id: conversationId, role: 'user', content: message },
      { user_id: userId, conversation_id: conversationId, role: 'assistant', content: reply },
    ]),
  );

  res.json({ conversationId, reply });
}

// GET /api/chat/conversations -> one entry per conversation with its first message as title
export async function listConversations(req, res) {
  const rows = unwrap(
    await db()
      .from('chats')
      .select('conversation_id, content, role, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(500),
  );
  const map = new Map();
  for (const r of rows) {
    const c = map.get(r.conversation_id) || { id: r.conversation_id, updatedAt: r.created_at, title: '' };
    if (r.role === 'user') c.title = r.content.slice(0, 60); // oldest user message wins (rows are newest-first)
    map.set(r.conversation_id, c);
  }
  res.json({ conversations: [...map.values()].slice(0, Number(req.query.limit) || 20) });
}

// GET /api/chat/:conversationId
export async function getConversation(req, res) {
  const messages = unwrap(
    await db()
      .from('chats')
      .select('id, role, content, created_at')
      .eq('user_id', req.user.id)
      .eq('conversation_id', req.params.conversationId)
      .order('created_at', { ascending: true }),
  );
  res.json({ messages });
}

// DELETE /api/chat/:conversationId
export async function deleteConversation(req, res) {
  unwrap(await db().from('chats').delete().eq('user_id', req.user.id).eq('conversation_id', req.params.conversationId));
  res.status(204).end();
}
