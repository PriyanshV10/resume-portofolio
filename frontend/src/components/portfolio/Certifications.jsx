import { Award, Trophy } from 'lucide-react';
import { hasText } from '../../utils/profileUtils';

export default function Certifications({ certifications, achievements }) {
  const hasCerts = Array.isArray(certifications) && certifications.length > 0;
  const hasAchievements = Array.isArray(achievements) && achievements.length > 0;

  if (!hasCerts && !hasAchievements) return null;

  return (
    <section id="credentials" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        {hasCerts && hasAchievements
          ? 'Certifications & Achievements'
          : hasCerts
            ? 'Certifications'
            : 'Achievements'}
      </h2>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {hasCerts && (
          <div className="space-y-3">
            {certifications.map((cert, idx) => (
              <article
                key={`${cert.title || 'cert'}-${idx}`}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition hover:border-indigo-200 sm:p-5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  {hasText(cert.title) && (
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {cert.title}
                    </h3>
                  )}
                  {(hasText(cert.issuer) || hasText(cert.year)) && (
                    <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {[cert.issuer, cert.year].filter(hasText).join(' • ')}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {hasAchievements && (
          <div
            className={[
              'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900',
              !hasCerts ? 'md:col-span-2' : '',
            ].join(' ')}
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Trophy className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Highlights & Achievements</span>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {achievements.map((item, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500 dark:bg-indigo-400"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
