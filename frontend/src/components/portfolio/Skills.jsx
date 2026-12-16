import { hasText } from '../../utils/profileUtils';

export default function Skills({ skills }) {
  if (!Array.isArray(skills) || skills.length === 0) return null;

  return (
    <section id="skills" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        Skills
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {skills.map((group, idx) => {
          if (!group.items || group.items.length === 0) return null;

          return (
            <article
              key={`${group.category || 'skills'}-${idx}`}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              {hasText(group.category) && (
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {group.category}
                </h3>
              )}

              <div className={hasText(group.category) ? 'mt-3 flex flex-wrap gap-2' : 'flex flex-wrap gap-2'}>
                {group.items.map((item, itemIdx) => (
                  <span
                    key={itemIdx}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500/70 dark:hover:text-indigo-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
