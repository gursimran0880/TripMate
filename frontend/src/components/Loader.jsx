import { motion } from 'framer-motion';

// Spinner. Use <Loader full /> to center it on the whole screen.
export default function Loader({ full = false, label = 'Loading...' }) {
  const spinner = (
    <div className="flex flex-col items-center gap-3 text-slate-400" role="status">
      <motion.div
        className="h-10 w-10 rounded-full border-2 border-violet-500/20 border-t-violet-400"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
      />
      <span className="text-sm">{label}</span>
    </div>
  );
  return full ? <div className="grid min-h-dvh place-items-center">{spinner}</div> : <div className="grid place-items-center py-12">{spinner}</div>;
}

// Grey shimmering placeholder blocks while data loads.
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-white/5 ${className}`} />;
}
