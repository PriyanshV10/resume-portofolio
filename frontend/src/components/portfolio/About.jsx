import { hasText } from '../../utils/profileUtils';

export default function About({ about }) {
  if (!hasText(about)) return null;

  return (
    <section id="about" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        About
      </h2>
      <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base leading-relaxed text-slate-700 [overflow-wrap:anywhere] sm:text-lg dark:text-slate-300">
          {about}
        </p>
      </div>
    </section>
  );
}
