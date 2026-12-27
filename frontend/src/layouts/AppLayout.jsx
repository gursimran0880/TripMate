import { motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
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
        {/* No exit animation: the leaving page would briefly mount the next one, loading its data twice */}
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-24 lg:pt-8"
        >
          <Outlet />
        </motion.main>
      </div>
      <BottomNav />
      <FloatingChat />
    </div>
  );
}
