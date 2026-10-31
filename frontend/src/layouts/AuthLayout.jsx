import { motion } from 'framer-motion';
import Logo from '../components/Logo';

// Centered glass card used by Login and Signup.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-md rounded-3xl p-6 sm:p-8"
      >
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <h1 className="text-center font-display text-2xl font-bold text-white">{title}</h1>
        <p className="mt-1 text-center text-sm text-slate-400">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </motion.div>
    </div>
  );
}
