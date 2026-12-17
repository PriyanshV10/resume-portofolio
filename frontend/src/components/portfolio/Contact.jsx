import { ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { hasContactSection, hasText, safeExternalUrl } from '../../utils/profileUtils';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

export default function Contact({ profile }) {
  if (!hasContactSection(profile)) return null;

  const linkedinUrl = safeExternalUrl(profile.links?.linkedin);
  const githubUrl = safeExternalUrl(profile.links?.github);
  const websiteUrl = safeExternalUrl(profile.links?.website);
  const otherLinks = (profile.links?.other || [])
    .map(safeExternalUrl)
    .filter(Boolean);

  return (
    <footer
      id="contact"
      className="scroll-mt-24 border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase dark:text-indigo-400">
          Contact
        </h2>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Get in touch
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {hasText(profile.email) && (
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 [overflow-wrap:anywhere] transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-300"
            >
              <Mail className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
          )}

          {hasText(profile.phone) && (
            <a
              href={`tel:${profile.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-300"
            >
              <Phone className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>{profile.phone}</span>
            </a>
          )}

          {hasText(profile.location) && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>

        {(linkedinUrl || githubUrl || websiteUrl || otherLinks.length > 0) && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
              >
                <LinkedInIcon className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
            )}

            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>GitHub</span>
              </a>
            )}

            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Personal website"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>Website</span>
              </a>
            )}

            {otherLinks.map((link, idx) => (
              <a
                key={idx}
                href={link}
                target="_blank"
                rel="noreferrer"
                aria-label={`External link ${idx + 1}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Link</span>
              </a>
            ))}
          </div>
        )}

        <div className="mt-10 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
          {hasText(profile.name) ? `© ${new Date().getFullYear()} ${profile.name}` : `© ${new Date().getFullYear()}`}
        </div>
      </div>
    </footer>
  );
}
