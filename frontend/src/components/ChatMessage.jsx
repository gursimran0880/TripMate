import { motion } from 'framer-motion';
import { Bot, User, Volume2 } from 'lucide-react';
import Markdown from 'react-markdown';

// A single chat bubble. Assistant replies are rendered as markdown.
export default function ChatMessage({ role, content, onSpeak }) {
  const isUser = role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
          isUser ? 'bg-indigo-600/40' : 'bg-gradient-to-br from-violet-600 to-fuchsia-600'
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </span>
      <div
        className={`group relative max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'rounded-tr-sm bg-indigo-600/80 text-white' : 'rounded-tl-sm bg-white/5 text-slate-200'
        }`}
      >
        {isUser ? <p className="whitespace-pre-wrap">{content}</p> : <div className="prose-chat"><Markdown>{content}</Markdown></div>}
        {!isUser && onSpeak && (
          <button
            onClick={() => onSpeak(content)}
            className="absolute -right-8 top-1 rounded-md p-1 text-slate-500 transition hover:text-white lg:opacity-0 lg:group-hover:opacity-100"
            title="Read aloud"
            aria-label="Read aloud"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

// Three bouncing dots while the AI is thinking.
export function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl bg-white/5 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-violet-300"
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}
