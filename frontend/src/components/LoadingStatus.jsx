import { useEffect, useState } from 'react';

const LOADING_MESSAGES = [
  'Reading your resume...',
  'Structuring your details...',
  'Building your portfolio...',
];

export default function LoadingStatus() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-3.5 text-sm font-medium text-indigo-900"
    >
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"
        aria-hidden="true"
      />
      <span>{LOADING_MESSAGES[messageIndex]}</span>
    </div>
  );
}
