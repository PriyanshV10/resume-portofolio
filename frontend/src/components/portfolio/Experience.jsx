import { Briefcase, Calendar, MapPin } from 'lucide-react';
import { hasText } from '../../utils/profileUtils';

export default function Experience({ experience }) {
  if (!Array.isArray(experience) || experience.length === 0) return null;

  return (
    <section id="experience" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        Experience
      </h2>

      <div className="relative mt-5 space-y-6 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-indigo-200 dark:before:bg-indigo-900/70">
        {experience.map((item, idx) => {
          const dateRange = [item.startDate, item.endDate].filter(hasText).join(' – ');

          return (
            <article
              key={`${item.company || 'exp'}-${idx}`}
              className="relative rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-indigo-200 hover:shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
            >
              <span
                aria-hidden="true"
                className="absolute top-6 -left-[23px] h-3 w-3 rounded-full border-2 border-white bg-indigo-600 shadow-2xs dark:border-slate-950 dark:bg-indigo-400"
              />

              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  {hasText(item.role) && (
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {item.role}
                    </h3>
                  )}
                  {hasText(item.company) && (
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.company}</span>
                    </p>
                  )}
                </div>

                {(dateRange || hasText(item.location)) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {dateRange && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{dateRange}</span>
                      </span>
                    )}
                    {hasText(item.location) && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.location}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {Array.isArray(item?.bullets) && item.bullets.filter(hasText).length > 0 && (
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.bullets.filter(hasText).map((bullet, bIdx) => (
                    <li key={bIdx} className="flex gap-2.5 [overflow-wrap:anywhere]">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500/70 dark:bg-indigo-400/80"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
