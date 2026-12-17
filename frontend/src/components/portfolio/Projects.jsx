import { ExternalLink, FolderGit2 } from 'lucide-react';
import { hasText, safeExternalUrl } from '../../utils/profileUtils';

export default function Projects({ projects }) {
  if (!Array.isArray(projects) || projects.length === 0) return null;

  return (
    <section id="projects" className="scroll-mt-24 animate-fade-in">
      <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
        Projects
      </h2>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, idx) => {
          const projectUrl = safeExternalUrl(project.link);

          return (
            <article
              key={`${project.name || 'project'}-${idx}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    <FolderGit2 className="h-5 w-5" aria-hidden="true" />
                  </span>

                  {projectUrl && (
                    <a
                      href={projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${project.name || 'project'} link`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
                    >
                      <span>View</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                {hasText(project?.name) && (
                  <h3 className="mt-4 text-base font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                    {project.name}
                  </h3>
                )}

                {hasText(project?.description) && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                    {project.description}
                  </p>
                )}
              </div>

              {Array.isArray(project?.techStack) && project.techStack.filter(hasText).length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
                  {project.techStack.filter(hasText).map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
