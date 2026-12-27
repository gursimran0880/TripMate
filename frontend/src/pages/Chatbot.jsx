import { MessageSquarePlus, MessageSquareText, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ChatWindow from '../components/ChatWindow';
import { useAsync } from '../hooks/useAsync';
import { chatService } from '../services/chatService';

// Full-page chat, ChatGPT style: conversation list on the left, chat on the right.
// The open conversation id lives in the URL (?c=...) so it survives refreshes.
export default function Chatbot() {
  const [params, setParams] = useSearchParams();
  const conversationId = params.get('c');
  const { data: conversations, reload } = useAsync(() => chatService.conversations(30), []);

  const open = (id) => setParams(id ? { c: id } : {});

  const remove = async (id) => {
    try {
      await chatService.remove(id);
      if (id === conversationId) open(null);
      reload();
      toast.success('Conversation deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="grid h-[calc(100dvh-12rem)] gap-4 lg:h-[calc(100dvh-8rem)] lg:grid-cols-[260px_1fr]">
      <aside className="glass hidden flex-col rounded-2xl p-3 lg:flex">
        <button onClick={() => open(null)} className="btn-primary mb-3 w-full">
          <MessageSquarePlus className="h-4 w-4" /> New chat
        </button>
        <ul className="flex-1 space-y-1 overflow-y-auto">
          {conversations?.map((c) => (
            <li key={c.id} className="group flex items-center">
              <button
                onClick={() => open(c.id)}
                className={`flex flex-1 items-center gap-2 truncate rounded-lg px-2.5 py-2 text-left text-sm ${
                  c.id === conversationId ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'
                }`}
              >
                <MessageSquareText className="h-4 w-4 shrink-0" />
                <span className="truncate">{c.title || 'New conversation'}</span>
              </button>
              <button onClick={() => remove(c.id)} className="p-1.5 text-slate-600 hover:text-red-400 lg:opacity-0 lg:group-hover:opacity-100" aria-label="Delete conversation">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="glass flex min-h-0 flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
          <p className="hidden font-semibold text-white lg:block">✨ TripMate Assistant</p>
          {/* Phones: pick a past conversation here, since the list on the left is hidden */}
          <select value={conversationId || ''} onChange={(e) => open(e.target.value || null)} className="input mr-2 min-w-0 flex-1 py-1.5 lg:hidden" aria-label="Conversation">
            <option value="" className="bg-ink-900">New conversation</option>
            {conversations?.map((c) => <option key={c.id} value={c.id} className="bg-ink-900">{c.title || 'Conversation'}</option>)}
          </select>
          <button onClick={() => open(null)} className="btn-ghost px-3 py-1.5 text-xs lg:hidden">
            <MessageSquarePlus className="h-4 w-4" /> New
          </button>
        </div>
        <ChatWindow
          conversationId={conversationId}
          onConversationChange={(id) => {
            open(id);
            reload(); // a new conversation appears in the sidebar
          }}
        />
      </section>
    </div>
  );
}
