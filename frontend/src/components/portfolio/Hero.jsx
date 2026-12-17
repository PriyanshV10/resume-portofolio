import { ArrowDownRight, Briefcase, Globe, GraduationCap, Mail, MapPin, Sparkles } from 'lucide-react';
import { getHeroTagline, hasContactSection, hasText, safeExternalUrl } from '../../utils/profileUtils';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

export default function Hero({ profile }) {
  const tagline = getHeroTagline(profile.about);
  const githubUrl = safeExternalUrl(profile.links?.github);
  const linkedinUrl = safeExternalUrl(profile.links?.linkedin);
  const websiteUrl = safeExternalUrl(profile.links?.website);
  const showContactBtn = hasContactSection(profile);

  const latestExperience = Array.isArray(profile?.experience) ? profile.experience[0] : null;
  const latestEducation = Array.isArray(profile?.education) ? profile.education[0] : null;
  const topSkills = (Array.isArray(profile?.skills) ? profile.skills : [])
    .flatMap((group) => (Array.isArray(group?.items) ? group.items : []))
    .filter(hasText)
    .slice(0, 4);

  const hasSnapshot =
    hasText(latestExperience?.role) ||
    hasText(latestEducation?.institution) ||
    topSkills.length > 0;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-slate-100/80 dark:border-slate-800/80 dark:from-indigo-950/50 dark:via-slate-950 dark:to-slate-900"
    >
      {/* Subtle radial dot matrix for visual depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_40%,transparent_100%)] dark:opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15"
      />

      <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-22">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className={`animate-fade-in ${hasSnapshot ? 'lg:col-span-7' : 'lg:col-span-10'}`}>
            {hasText(profile.location) && (
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/85 px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs backdrop-blur-xs dark:border-indigo-800/60 dark:bg-slate-900/85 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>{profile.location}</span>
              </div>
            )}

            {hasText(profile.name) && (
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1] dark:text-white">
                {profile.name}
              </h1>
            )}

            {hasText(profile.headline) && (
              <p className="mt-3 text-lg font-semibold text-indigo-600 sm:text-2xl dark:text-indigo-400">
                {profile.headline}
              </p>
            )}

            {tagline && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:mt-5 sm:text-lg dark:text-slate-300">
                {tagline}
              </p>
            )}

            {(showContactBtn || githubUrl || linkedinUrl || websiteUrl) && (
              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                {showContactBtn && (
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Contact</span>
                    <ArrowDownRight className="h-4 w-4 opacity-80" aria-hidden="true" />
                  </a>
                )}

                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}

                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
                  >
                    <LinkedInIcon className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}

                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
                  >
                    <Globe className="h-4 w-4" aria-hidden="true" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {hasSnapshot && (
            <aside className="animate-fade-in rounded-2xl border border-slate-200/90 bg-white/80 p-5 shadow-sm backdrop-blur-md sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-[11px] font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
                At a glance
              </p>

              <div className="mt-4 space-y-4">
                {(hasText(latestExperience?.role) || hasText(latestExperience?.company)) && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Current / Recent Role
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {[latestExperience.role, latestExperience.company].filter(hasText).join(' · ')}
                      </p>
                    </div>
                  </div>
                )}

                {hasText(latestEducation?.institution) && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Education
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {[latestEducation.degree, latestEducation.institution].filter(hasText).join(' · ')}
                      </p>
                    </div>
                  </div>
                )}

                {topSkills.length > 0 && (
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Core Stack
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {topSkills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
