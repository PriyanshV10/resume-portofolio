import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import About from '../components/portfolio/About';
import Certifications from '../components/portfolio/Certifications';
import Contact from '../components/portfolio/Contact';
import Education from '../components/portfolio/Education';
import Experience from '../components/portfolio/Experience';
import Hero from '../components/portfolio/Hero';
import Navbar from '../components/portfolio/Navbar';
import Projects from '../components/portfolio/Projects';
import Skills from '../components/portfolio/Skills';
import sampleProfile from '../mock/sample.json';
import { buildPortfolioHtml } from '../utils/buildPortfolioHtml';
import { getAvailableSections, hasText } from '../utils/profileUtils';

export default function PortfolioPage({ profile }) {
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === 'true';
  const activeProfile = isDemo ? sampleProfile : profile;

  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('portfolio-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [downloadNotice, setDownloadNotice] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    window.localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (hasText(activeProfile?.name)) {
      document.title = `${activeProfile.name} — Portfolio`;
    } else {
      document.title = 'Portfolio Preview';
    }
    return () => {
      document.title = 'Resume to Portfolio';
    };
  }, [activeProfile?.name]);

  if (!activeProfile) {
    return <Navigate to="/" replace />;
  }

  const sections = getAvailableSections(activeProfile);

  const handleDownloadClick = () => {
    const html = buildPortfolioHtml(activeProfile, {
      initialTheme: isDark ? 'dark' : 'light',
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'portfolio.html';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 3000);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      {/* Preview utility bar */}
      <div className="border-b border-slate-200 bg-slate-100/90 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Portfolio Preview
            </span>
            {isDemo && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Demo Data
              </span>
            )}
            {downloadNotice && (
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                Downloaded portfolio.html
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">New upload</span>
              <span className="hidden sm:inline">Upload another resume</span>
            </Link>
            <button
              type="button"
              onClick={handleDownloadClick}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download portfolio</span>
            </button>
          </div>
        </div>
      </div>

      <Navbar
        name={activeProfile.name}
        sections={sections}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <Hero profile={activeProfile} />

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:space-y-16 sm:px-6 sm:py-16">
        <About about={activeProfile.about} />
        <Experience experience={activeProfile.experience} />
        <Projects projects={activeProfile.projects} />
        <Skills skills={activeProfile.skills} />
        <Education education={activeProfile.education} />
        <Certifications
          certifications={activeProfile.certifications}
          achievements={activeProfile.achievements}
        />
      </main>

      <Contact profile={activeProfile} />
    </div>
  );
}
