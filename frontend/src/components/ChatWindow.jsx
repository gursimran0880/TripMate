import { Mic, MicOff, Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSpeech } from '../hooks/useSpeech';
import { chatService } from '../services/chatService';
import ChatMessage, { TypingIndicator } from './ChatMessage';

export const SUGGESTIONS = [
  'Plan a 3-day budget trip to Goa',
  'Best local foods to try in Tokyo?',
  'How do I get around Paris cheaply?',
  'Safety tips for solo travel in Bangkok',
];

/**
 * The actual chat UI, shared by the full Chatbot page and the floating widget.
 * Props:
 *  - conversationId / onConversationChange: lets the parent track which conversation is open
 *  - compact: smaller paddings for the floating widget
 */
export default function ChatWindow({ conversationId, onConversationChange, compact = false }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Voice: speech-to-text fills the input box
  const onResult = useCallback((text) => setInput((prev) => (prev ? `${prev} ${text}` : text)), []);
  const { supported, listening, listen, stop, speak } = useSpeech({ onResult });

  // Load history whenever the selected conversation changes
  useEffect(() => {
    if (!conversationId) return setMessages([]);
    chatService
      .messages(conversationId)
      .then(setMessages)
      .catch((err) => toast.error(err.message));
  }, [conversationId]);

  // Auto-scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (text = input) => {
    const message = text.trim();
    if (!message || sending) return;

    // Optimistic UI: show the user's message immediately
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'user', content: message }]);
    setInput('');
    setSending(true);
    try {
      const { reply, conversationId: newId } = await chatService.send(message, conversationId);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', content: reply }]);
      if (newId !== conversationId) onConversationChange?.(newId);
    } catch (err) {
      toast.error(err.message);
      setMessages((m) => m.slice(0, -1)); // roll back the optimistic message
      setInput(message);
    } finally {
      setSending(false);
    }
  };

  const pad = compact ? 'p-3' : 'p-4 sm:p-6';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={`flex-1 space-y-4 overflow-y-auto ${pad}`}>
        {messages.length === 0 && !sending && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="font-display text-xl font-semibold text-white">Where to next? ✈️</p>
            <p className="mt-1 text-sm text-slate-400">Ask about destinations, budgets, food, transport or safety.</p>
            <div className="mt-5 grid w-full max-w-md gap-2">
              {SUGGESTIONS.slice(0, compact ? 2 : 4).map((s) => (
                <button key={s} onClick={() => send(s)} className="btn-ghost justify-start text-left font-normal">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <ChatMessage key={m.id} role={m.role} content={m.content} onSpeak={speak} />
        ))}
        {sending && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className={`flex items-end gap-2 border-t border-white/5 ${pad}`}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter makes a new line (like ChatGPT)
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={listening ? 'Listening...' : 'Ask TripMate anything...'}
          className="input max-h-32 resize-none"
        />
        {supported && (
          <button
            type="button"
            onClick={listening ? stop : listen}
            className={`btn-ghost px-3 ${listening ? 'neon-glow text-neon-pink' : ''}`}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary px-3" aria-label="Send">
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
