import { GraduationCap } from 'lucide-react';
import { hasText } from '../../utils/profileUtils';

export default function Education({ education }) {
  if (!Array.isArray(education) || education.length === 0) return null;

  return (
    <section id="education" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        Education
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {education.map((edu, idx) => {
          const degreeLine = [edu.degree, edu.field].filter(hasText).join(' in ');
          const years = [edu.startYear, edu.endYear].filter(hasText).join(' – ');

          return (
            <article
              key={`${edu.institution || 'edu'}-${idx}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {hasText(edu.grade) && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                      {edu.grade}
                    </span>
                  )}
                </div>

                {degreeLine && (
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {degreeLine}
                  </h3>
                )}
                {hasText(edu.institution) && (
                  <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                    {edu.institution}
                  </p>
                )}
              </div>

              {years && (
                <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {years}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
