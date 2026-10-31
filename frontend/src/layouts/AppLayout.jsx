import { AnimatePresence, motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import FloatingChat from '../components/FloatingChat';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

// Shell for every logged-in page: sidebar + top navbar + animated page area + floating chatbot.
export default function AppLayout() {
  const location = useLocation();
  return (
    <div className="min-h-dvh">
      <Sidebar />
      <div className="lg:pl-64">
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
      <FloatingChat />
    </div>
  );
}
