import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

// Voice assistant helpers using the browser's free Web Speech API.
// Works best in Chrome/Edge. `supported` is false in browsers without it.
const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

const BLOCKED = 'The microphone is blocked. Allow it for this site in your browser settings.';
const PROBLEMS = {
  'not-allowed': BLOCKED,
  'service-not-allowed': BLOCKED,
  'audio-capture': 'No microphone was found.',
  'no-speech': "I didn't hear anything. Try again.",
  network: 'Voice input needs an internet connection.',
};

export function useSpeech({ onResult } = {}) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!Recognition) return;
    const r = new Recognition();
    r.lang = 'en-US';
    r.interimResults = false;
    r.onresult = (e) => onResult?.(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = ({ error }) => {
      setListening(false);
      if (error !== 'aborted') toast.error(PROBLEMS[error] || "Voice input didn't work. Try again.", { id: 'voice' });
    };
    recognitionRef.current = r;
    return () => r.abort();
  }, [onResult]);

  const listen = useCallback(() => {
    if (!recognitionRef.current) return;
    setListening(true);
    recognitionRef.current.start();
  }, []);

  const stop = useCallback(() => recognitionRef.current?.stop(), []);

  // Read text aloud. We strip markdown symbols so they aren't spoken.
  const speak = useCallback((text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text.replace(/[*#_`>-]/g, '')));
  }, []);

  return { supported: !!Recognition, listening, listen, stop, speak };
}
