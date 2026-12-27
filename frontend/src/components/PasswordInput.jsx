import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';

// Password field with a show/hide button. Props go to the <input>.
export default function PasswordInput({ id, label, ...props }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input id={id} type={visible ? 'text' : 'password'} required className="input px-10" {...props} />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted hover:text-ink"
        >
          <Icon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
