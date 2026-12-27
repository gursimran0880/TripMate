import { AnimatePresence, motion } from 'framer-motion';
import { Maximize2, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import ChatWindow from './ChatWindow';

// Floating chat bubble in the bottom-right corner of every app page.
// Phones and tablets reach the chat from the bottom bar instead.
export default function FloatingChat() {
  const { chatOpen, toggleChat } = useUiStore();
  const [conversationId, setConversationId] = useState(null);
  const { pathname } = useLocation();

  if (pathname === '/chat') return null; // the full chat page is already open

  return (
    <div className="fixed bottom-6 right-6 z-50 hidden lg:block">
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="glass mb-3 flex h-[560px] max-h-[70dvh] w-[400px] flex-col overflow-hidden rounded-2xl bg-ink-900/90"
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <p className="font-semibold text-white">✨ TripMate Assistant</p>
              <div className="flex gap-1">
                <Link to="/chat" onClick={toggleChat} className="rounded-lg p-1.5 hover:bg-white/5" aria-label="Open full chat">
                  <Maximize2 className="h-4 w-4" />
                </Link>
                <button onClick={toggleChat} className="rounded-lg p-1.5 hover:bg-white/5" aria-label="Close chat">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <ChatWindow compact conversationId={conversationId} onConversationChange={setConversationId} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={toggleChat}
        className="neon-glow ml-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-xl"
        aria-label={chatOpen ? 'Close assistant' : 'Open assistant'}
      >
        {chatOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.button>
    </div>
  );
}
