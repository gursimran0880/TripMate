import { motion } from 'framer-motion';

// Base card used everywhere: card background + fade-up animation.
export default function Card({ children, className = '', delay = 0, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`card rounded-2xl p-5 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
