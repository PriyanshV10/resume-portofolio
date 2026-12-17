import {
  getAvailableSections,
  getHeroTagline,
  getInitials,
  hasContactSection,
  hasText,
  safeExternalUrl,
} from './profileUtils.js';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

const ICONS = {
  sun: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  menu: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  close: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  mapPin: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
  mail: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  phone: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  arrowDownRight: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 7 10 10"/><path d="M17 7v10H7"/></svg>',
  globe: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  externalLink: '<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  briefcase: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>',
  calendar: '<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
  graduationCap: '<svg class="icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
  folderGit: '<svg class="icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5"/><circle cx="13" cy="12" r="2"/><path d="M18 19c-2.8 0-5-2.2-5-5v8"/><circle cx="20" cy="19" r="2"/></svg>',
  award: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>',
  trophy: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  sparkles: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>',
  github: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
  linkedin: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
};

const STYLES = `
:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --surface-alt: #f8fafc;
  --surface-glass: rgba(255, 255, 255, 0.86);
  --text: #0f172a;
  --text-muted: #475569;
  --text-subtle: #64748b;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --accent: #4f46e5;
  --accent-hover: #4338ca;
  --accent-soft: #eef2ff;
  --accent-soft-text: #4338ca;
  --accent-border: #c7d2fe;
  --hero-grad: linear-gradient(135deg, rgba(238, 242, 255, 0.92), #ffffff 55%, rgba(241, 245, 249, 0.85));
  --dot-color: #6366f1;
  --dot-opacity: 0.42;
  --chip-bg: #f8fafc;
  --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-sm: 0 2px 6px rgba(15, 23, 42, 0.06);
  --shadow-md: 0 10px 24px rgba(15, 23, 42, 0.08);
}

html.dark {
  --bg: #020617;
  --surface: #0f172a;
  --surface-alt: #0f172a;
  --surface-glass: rgba(2, 6, 23, 0.86);
  --text: #f8fafc;
  --text-muted: #cbd5e1;
  --text-subtle: #94a3b8;
  --border: #1e293b;
  --border-strong: #334155;
  --accent: #6366f1;
  --accent-hover: #818cf8;
  --accent-soft: rgba(49, 46, 129, 0.55);
  --accent-soft-text: #a5b4fc;
  --accent-border: rgba(99, 102, 241, 0.45);
  --hero-grad: linear-gradient(135deg, rgba(30, 27, 75, 0.55), #020617 55%, #0f172a);
  --dot-color: #818cf8;
  --dot-opacity: 0.2;
  --chip-bg: rgba(30, 41, 59, 0.85);
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.25);
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.35);
  --shadow-md: 0 12px 28px rgba(0, 0, 0, 0.45);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
  overflow-x: hidden;
  overflow-wrap: anywhere;
  -webkit-font-smoothing: antialiased;
  transition: background-color 0.2s ease, color 0.2s ease;
}
a { color: inherit; text-decoration: none; }
ul { margin: 0; padding: 0; list-style: none; }
h1, h2, h3, p { margin: 0; }

.icon { width: 1rem; height: 1rem; flex-shrink: 0; }
.icon-sm { width: 0.875rem; height: 0.875rem; flex-shrink: 0; }
.icon-xs { width: 0.75rem; height: 0.75rem; flex-shrink: 0; }
.icon-lg { width: 1.25rem; height: 1.25rem; flex-shrink: 0; }

.container { max-width: 64rem; margin: 0 auto; padding: 0 1rem; }
@media (min-width: 640px) { .container { padding: 0 1.5rem; } }

/* Navbar */
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  border-bottom: 1px solid var(--border);
  background: var(--surface-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.875rem;
  padding-bottom: 0.875rem;
}
.brand { display: inline-flex; align-items: center; gap: 0.625rem; }
.brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: var(--accent);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.brand-name { font-size: 0.875rem; font-weight: 600; letter-spacing: -0.01em; }
.nav-right { display: flex; align-items: center; gap: 0.5rem; }
.nav-links { display: none; align-items: center; gap: 0.25rem; }
.nav-link {
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
  transition: background-color 0.15s ease, color 0.15s ease;
}
.nav-link:hover { background: var(--accent-soft); color: var(--accent-soft-text); }
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.icon-btn:hover { border-color: var(--accent); color: var(--accent-soft-text); }
.mobile-menu {
  display: none;
  border-top: 1px solid var(--border);
  background: var(--surface);
  padding: 0.75rem 1rem;
}
.mobile-menu.open { display: block; }
.mobile-link {
  display: block;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
}
.mobile-link:hover { background: var(--accent-soft); color: var(--accent-soft-text); }
@media (min-width: 768px) {
  .nav-links { display: flex; }
  .menu-toggle, .mobile-menu { display: none !important; }
}

/* Hero */
.hero {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
  background: var(--hero-grad);
}
.hero-dots {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: var(--dot-opacity);
  background-image: radial-gradient(var(--dot-color) 1px, transparent 1px);
  background-size: 24px 24px;
  -webkit-mask-image: radial-gradient(ellipse 75% 65% at 50% 30%, #000 40%, transparent 100%);
  mask-image: radial-gradient(ellipse 75% 65% at 50% 30%, #000 40%, transparent 100%);
}
.hero-glow {
  position: absolute;
  top: -7rem;
  right: 0;
  width: 24rem;
  height: 24rem;
  border-radius: 9999px;
  background: rgba(99, 102, 241, 0.16);
  filter: blur(64px);
  pointer-events: none;
}
.hero-inner { position: relative; padding-top: 3.5rem; padding-bottom: 3.5rem; }
@media (min-width: 640px) { .hero-inner { padding-top: 5.5rem; padding-bottom: 5.5rem; } }
.hero-grid { display: grid; gap: 2.5rem; align-items: center; }
@media (min-width: 1024px) {
  .hero-grid.with-snapshot { grid-template-columns: 7fr 5fr; }
}
.location-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  margin-bottom: 1rem;
  border-radius: 9999px;
  border: 1px solid var(--accent-border);
  background: var(--surface-glass);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-muted);
}
.location-pill svg { color: var(--accent); }
.hero-name {
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.1;
}
@media (min-width: 640px) { .hero-name { font-size: 3rem; } }
@media (min-width: 1024px) { .hero-name { font-size: 3.5rem; } }
.hero-headline {
  margin-top: 0.75rem;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--accent-soft-text);
}
@media (min-width: 640px) { .hero-headline { font-size: 1.5rem; } }
.hero-tagline {
  margin-top: 1rem;
  max-width: 42rem;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--text-muted);
}
@media (min-width: 640px) { .hero-tagline { margin-top: 1.25rem; font-size: 1.125rem; } }
.hero-actions {
  margin-top: 1.75rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
}
@media (min-width: 640px) { .hero-actions { margin-top: 2rem; gap: 0.75rem; } }
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.125rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: transform 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.btn:hover { transform: translateY(-2px); }
.btn-primary { background: var(--accent); color: #ffffff; box-shadow: var(--shadow-sm); }
.btn-primary:hover { background: var(--accent-hover); }
.btn-secondary {
  border: 1px solid var(--border-strong);
  background: var(--surface-glass);
  color: var(--text);
}
.btn-secondary:hover { border-color: var(--accent); color: var(--accent-soft-text); }

.snapshot-card {
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface-glass);
  padding: 1.25rem;
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(10px);
}
@media (min-width: 640px) { .snapshot-card { padding: 1.5rem; } }
.snapshot-list { margin-top: 1rem; display: grid; gap: 1rem; }
.snapshot-item { display: flex; align-items: flex-start; gap: 0.75rem; }
.snapshot-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  background: var(--accent-soft);
  color: var(--accent-soft-text);
  flex-shrink: 0;
}
.snapshot-label { font-size: 0.75rem; font-weight: 500; color: var(--text-subtle); }
.snapshot-value { font-size: 0.875rem; font-weight: 600; color: var(--text); }

/* Sections */
.main-sections {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding-top: 2.5rem;
  padding-bottom: 3rem;
}
@media (min-width: 640px) {
  .main-sections { gap: 4rem; padding-top: 4rem; padding-bottom: 4rem; }
}
.section { scroll-margin-top: 5.5rem; animation: fadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both; }
.section-eyebrow {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent-soft-text);
}
.card {
  border: 1px solid var(--border);
  border-radius: 1rem;
  background: var(--surface);
  padding: 1.25rem;
  box-shadow: var(--shadow-xs);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}
@media (min-width: 640px) { .card { padding: 1.5rem; } }
.card-hover:hover { border-color: var(--accent-border); box-shadow: var(--shadow-md); transform: translateY(-2px); }

/* About */
.about-card { margin-top: 0.75rem; }
.about-text { font-size: 1rem; line-height: 1.7; color: var(--text-muted); }
@media (min-width: 640px) { .about-text { font-size: 1.125rem; } }

/* Timeline */
.timeline {
  position: relative;
  margin-top: 1.25rem;
  padding-left: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.timeline::before {
  content: "";
  position: absolute;
  top: 0.5rem;
  bottom: 0.5rem;
  left: 7px;
  width: 2px;
  background: var(--accent-border);
}
.timeline-item { position: relative; }
.timeline-dot {
  position: absolute;
  top: 1.5rem;
  left: -23px;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  border: 2px solid var(--bg);
  background: var(--accent);
}
.exp-head { display: flex; flex-direction: column; gap: 0.5rem; justify-content: space-between; }
@media (min-width: 640px) { .exp-head { flex-direction: row; align-items: flex-start; } }
.exp-role { font-size: 1.125rem; font-weight: 700; }
.exp-company {
  margin-top: 0.125rem;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--accent-soft-text);
}
.exp-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-subtle);
}
.meta-inline { display: inline-flex; align-items: center; gap: 0.25rem; }
.bullet-list { margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; color: var(--text-muted); }
.bullet-item { display: flex; gap: 0.625rem; line-height: 1.6; }
.bullet-dot {
  margin-top: 0.5rem;
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 9999px;
  background: var(--accent);
  opacity: 0.75;
  flex-shrink: 0;
}

/* Grids */
.grid-2 { margin-top: 1rem; display: grid; gap: 1rem; }
@media (min-width: 640px) { .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.grid-projects { margin-top: 1rem; display: grid; gap: 1.25rem; }
@media (min-width: 640px) { .grid-projects { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .grid-projects { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.grid-creds { margin-top: 1rem; display: grid; gap: 1rem; }
@media (min-width: 768px) { .grid-creds { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* Cards content */
.project-card, .edu-card { display: flex; flex-direction: column; justify-content: space-between; }
.card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; }
.card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.75rem;
  background: var(--accent-soft);
  color: var(--accent-soft-text);
  flex-shrink: 0;
}
.view-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.625rem;
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
}
.view-link:hover { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-soft-text); }
.card-title { margin-top: 1rem; font-size: 1rem; font-weight: 700; }
.card-desc { margin-top: 0.5rem; font-size: 0.875rem; line-height: 1.6; color: var(--text-muted); }
.chips { display: flex; flex-wrap: wrap; gap: 0.375rem; margin-top: 1rem; }
.chip-accent {
  padding: 0.125rem 0.625rem;
  border-radius: 0.375rem;
  background: var(--accent-soft);
  color: var(--accent-soft-text);
  font-size: 0.75rem;
  font-weight: 500;
}
.chip-neutral {
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid var(--border);
  background: var(--chip-bg);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 500;
}
.skill-title { font-size: 0.875rem; font-weight: 600; margin-bottom: 0.75rem; }
.grade-pill {
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  background: var(--accent-soft);
  color: var(--accent-soft-text);
  font-size: 0.75rem;
  font-weight: 600;
}
.edu-years { margin-top: 1rem; font-size: 0.75rem; font-weight: 500; color: var(--text-subtle); }

/* Certs & Achievements */
.cert-stack { display: flex; flex-direction: column; gap: 0.75rem; }
.cert-card { display: flex; align-items: flex-start; gap: 0.875rem; }
.cert-title { font-size: 0.875rem; font-weight: 700; }
.cert-meta { margin-top: 0.25rem; font-size: 0.75rem; font-weight: 500; color: var(--text-subtle); }
.ach-head { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.75rem; }
.ach-head svg { color: var(--accent-soft-text); }
.span-full { grid-column: 1 / -1; }

/* Footer */
.site-footer {
  border-top: 1px solid var(--border);
  background: var(--surface);
  scroll-margin-top: 5.5rem;
}
.footer-inner { padding-top: 3rem; padding-bottom: 3rem; }
@media (min-width: 640px) { .footer-inner { padding-top: 4rem; padding-bottom: 4rem; } }
.footer-title { margin-top: 0.5rem; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; }
.contact-row { margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.75rem; }
.contact-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid var(--border);
  background: var(--bg);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
}
.contact-pill:hover { border-color: var(--accent); color: var(--accent-soft-text); }
.contact-pill svg { color: var(--accent-soft-text); }
.social-row { margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.625rem; }
.social-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.875rem;
  border-radius: 0.75rem;
  border: 1px solid var(--border);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
}
.social-pill:hover { border-color: var(--accent); color: var(--accent-soft-text); }
.copyright {
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
  font-size: 0.75rem;
  color: var(--text-subtle);
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
`;

function renderNavbar(profile, sections) {
  const initials = escapeHtml(getInitials(profile?.name));
  const nameHtml = hasText(profile?.name)
    ? `<span class="brand-name">${escapeHtml(profile.name)}</span>`
    : '';

  const desktopLinks = sections
    .map((s) => `<li><a class="nav-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.label)}</a></li>`)
    .join('');

  const mobileLinks = sections
    .map((s) => `<li><a class="mobile-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.label)}</a></li>`)
    .join('');

  return `
  <header class="site-header">
    <nav class="container nav-inner" aria-label="Portfolio sections">
      <a class="brand" href="#top">
        <span class="brand-badge">${initials}</span>
        ${nameHtml}
      </a>
      <div class="nav-right">
        ${sections.length > 0 ? `<ul class="nav-links">${desktopLinks}</ul>` : ''}
        <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle color theme">
          <span id="theme-icon-sun" style="display:none">${ICONS.sun}</span>
          <span id="theme-icon-moon">${ICONS.moon}</span>
        </button>
        ${
          sections.length > 0
            ? `<button type="button" id="menu-toggle" class="icon-btn menu-toggle" aria-expanded="false" aria-label="Toggle navigation menu">
                 <span id="menu-icon-open">${ICONS.menu}</span>
                 <span id="menu-icon-close" style="display:none">${ICONS.close}</span>
               </button>`
            : ''
        }
      </div>
    </nav>
    ${
      sections.length > 0
        ? `<div id="mobile-menu" class="mobile-menu"><ul>${mobileLinks}</ul></div>`
        : ''
    }
  </header>`;
}

function renderHero(profile) {
  const tagline = getHeroTagline(profile?.about);
  const githubUrl = safeExternalUrl(profile?.links?.github);
  const linkedinUrl = safeExternalUrl(profile?.links?.linkedin);
  const websiteUrl = safeExternalUrl(profile?.links?.website);
  const showContact = hasContactSection(profile);

  const latestExp = profile?.experience?.[0];
  const latestEdu = profile?.education?.[0];
  const topSkills = (profile?.skills || [])
    .flatMap((g) => g.items || [])
    .filter(hasText)
    .slice(0, 4);

  const hasSnapshot =
    hasText(latestExp?.role) || hasText(latestEdu?.institution) || topSkills.length > 0;

  const snapshotHtml = hasSnapshot
    ? `<aside class="snapshot-card">
        <p class="section-eyebrow">At a glance</p>
        <div class="snapshot-list">
          ${
            hasText(latestExp?.role) || hasText(latestExp?.company)
              ? `<div class="snapshot-item">
                  <span class="snapshot-icon">${ICONS.briefcase}</span>
                  <div>
                    <p class="snapshot-label">Current / Recent Role</p>
                    <p class="snapshot-value">${escapeHtml([latestExp.role, latestExp.company].filter(hasText).join(' · '))}</p>
                  </div>
                </div>`
              : ''
          }
          ${
            hasText(latestEdu?.institution)
              ? `<div class="snapshot-item">
                  <span class="snapshot-icon">${ICONS.graduationCap}</span>
                  <div>
                    <p class="snapshot-label">Education</p>
                    <p class="snapshot-value">${escapeHtml([latestEdu.degree, latestEdu.institution].filter(hasText).join(' · '))}</p>
                  </div>
                </div>`
              : ''
          }
          ${
            topSkills.length > 0
              ? `<div class="snapshot-item">
                  <span class="snapshot-icon">${ICONS.sparkles}</span>
                  <div>
                    <p class="snapshot-label">Core Stack</p>
                    <div class="chips" style="margin-top:0.375rem">
                      ${topSkills.map((s) => `<span class="chip-neutral">${escapeHtml(s)}</span>`).join('')}
                    </div>
                  </div>
                </div>`
              : ''
          }
        </div>
      </aside>`
    : '';

  const actionsHtml =
    showContact || githubUrl || linkedinUrl || websiteUrl
      ? `<div class="hero-actions">
          ${showContact ? `<a class="btn btn-primary" href="#contact">${ICONS.mail}<span>Contact</span>${ICONS.arrowDownRight}</a>` : ''}
          ${githubUrl ? `<a class="btn btn-secondary" href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">${ICONS.github}<span>GitHub</span></a>` : ''}
          ${linkedinUrl ? `<a class="btn btn-secondary" href="${escapeHtml(linkedinUrl)}" target="_blank" rel="noreferrer">${ICONS.linkedin}<span>LinkedIn</span></a>` : ''}
          ${websiteUrl ? `<a class="btn btn-secondary" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noreferrer">${ICONS.globe}<span>Website</span></a>` : ''}
        </div>`
      : '';

  return `
  <section id="top" class="hero">
    <div class="hero-dots" aria-hidden="true"></div>
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="container hero-inner">
      <div class="hero-grid ${hasSnapshot ? 'with-snapshot' : ''}">
        <div>
          ${hasText(profile?.location) ? `<div class="location-pill">${ICONS.mapPin}<span>${escapeHtml(profile.location)}</span></div>` : ''}
          ${hasText(profile?.name) ? `<h1 class="hero-name">${escapeHtml(profile.name)}</h1>` : ''}
          ${hasText(profile?.headline) ? `<p class="hero-headline">${escapeHtml(profile.headline)}</p>` : ''}
          ${tagline ? `<p class="hero-tagline">${escapeHtml(tagline)}</p>` : ''}
          ${actionsHtml}
        </div>
        ${snapshotHtml}
      </div>
    </div>
  </section>`;
}

function renderAbout(about) {
  if (!hasText(about)) return '';
  return `
  <section id="about" class="section">
    <h2 class="section-eyebrow">About</h2>
    <div class="card about-card">
      <p class="about-text">${escapeHtml(about)}</p>
    </div>
  </section>`;
}

function renderExperience(experience) {
  if (!Array.isArray(experience) || experience.length === 0) return '';
  const itemsHtml = experience
    .map((item) => {
      const dates = [item.startDate, item.endDate].filter(hasText).join(' – ');
      const bulletsHtml =
        item.bullets?.length > 0
          ? `<ul class="bullet-list">${item.bullets
              .filter(hasText)
              .map((b) => `<li class="bullet-item"><span class="bullet-dot" aria-hidden="true"></span><span>${escapeHtml(b)}</span></li>`)
              .join('')}</ul>`
          : '';

      return `
      <article class="card timeline-item">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="exp-head">
          <div>
            ${hasText(item.role) ? `<h3 class="exp-role">${escapeHtml(item.role)}</h3>` : ''}
            ${hasText(item.company) ? `<p class="exp-company">${ICONS.briefcase}<span>${escapeHtml(item.company)}</span></p>` : ''}
          </div>
          ${
            dates || hasText(item.location)
              ? `<div class="exp-meta">
                  ${dates ? `<span class="meta-inline">${ICONS.calendar}<span>${escapeHtml(dates)}</span></span>` : ''}
                  ${hasText(item.location) ? `<span class="meta-inline">${ICONS.mapPin}<span>${escapeHtml(item.location)}</span></span>` : ''}
                </div>`
              : ''
          }
        </div>
        ${bulletsHtml}
      </article>`;
    })
    .join('');

  return `
  <section id="experience" class="section">
    <h2 class="section-eyebrow">Experience</h2>
    <div class="timeline">${itemsHtml}</div>
  </section>`;
}

function renderProjects(projects) {
  if (!Array.isArray(projects) || projects.length === 0) return '';
  const cardsHtml = projects
    .map((proj) => {
      const url = safeExternalUrl(proj.link);
      const tags =
        proj.techStack?.length > 0
          ? `<div class="chips">${proj.techStack
              .filter(hasText)
              .map((t) => `<span class="chip-accent">${escapeHtml(t)}</span>`)
              .join('')}</div>`
          : '';

      return `
      <article class="card card-hover project-card">
        <div>
          <div class="card-top">
            <span class="card-icon">${ICONS.folderGit}</span>
            ${url ? `<a class="view-link" href="${escapeHtml(url)}" target="_blank" rel="noreferrer"><span>View</span>${ICONS.externalLink}</a>` : ''}
          </div>
          ${hasText(proj.name) ? `<h3 class="card-title">${escapeHtml(proj.name)}</h3>` : ''}
          ${hasText(proj.description) ? `<p class="card-desc">${escapeHtml(proj.description)}</p>` : ''}
        </div>
        ${tags}
      </article>`;
    })
    .join('');

  return `
  <section id="projects" class="section">
    <h2 class="section-eyebrow">Projects</h2>
    <div class="grid-projects">${cardsHtml}</div>
  </section>`;
}

function renderSkills(skills) {
  if (!Array.isArray(skills) || skills.length === 0) return '';
  const cardsHtml = skills
    .filter((group) => Array.isArray(group.items) && group.items.some(hasText))
    .map(
      (group) => `
      <article class="card">
        ${hasText(group.category) ? `<h3 class="skill-title">${escapeHtml(group.category)}</h3>` : ''}
        <div class="chips" style="margin-top:0">
          ${group.items
            .filter(hasText)
            .map((item) => `<span class="chip-neutral">${escapeHtml(item)}</span>`)
            .join('')}
        </div>
      </article>`
    )
    .join('');

  if (!cardsHtml) return '';

  return `
  <section id="skills" class="section">
    <h2 class="section-eyebrow">Skills</h2>
    <div class="grid-2">${cardsHtml}</div>
  </section>`;
}

function renderEducation(education) {
  if (!Array.isArray(education) || education.length === 0) return '';
  const cardsHtml = education
    .map((edu) => {
      const degreeLine = [edu.degree, edu.field].filter(hasText).join(' in ');
      const years = [edu.startYear, edu.endYear].filter(hasText).join(' – ');

      return `
      <article class="card edu-card">
        <div>
          <div class="card-top">
            <span class="card-icon">${ICONS.graduationCap}</span>
            ${hasText(edu.grade) ? `<span class="grade-pill">${escapeHtml(edu.grade)}</span>` : ''}
          </div>
          ${degreeLine ? `<h3 class="card-title">${escapeHtml(degreeLine)}</h3>` : ''}
          ${hasText(edu.institution) ? `<p class="card-desc" style="font-weight:500">${escapeHtml(edu.institution)}</p>` : ''}
        </div>
        ${years ? `<p class="edu-years">${escapeHtml(years)}</p>` : ''}
      </article>`;
    })
    .join('');

  return `
  <section id="education" class="section">
    <h2 class="section-eyebrow">Education</h2>
    <div class="grid-2">${cardsHtml}</div>
  </section>`;
}

function renderCertifications(certifications, achievements) {
  const hasCerts = Array.isArray(certifications) && certifications.length > 0;
  const hasAch = Array.isArray(achievements) && achievements.some(hasText);
  if (!hasCerts && !hasAch) return '';

  const heading =
    hasCerts && hasAch ? 'Certifications & Achievements' : hasCerts ? 'Certifications' : 'Achievements';

  const certsHtml = hasCerts
    ? `<div class="cert-stack">${certifications
        .map(
          (cert) => `
        <article class="card cert-card">
          <span class="card-icon">${ICONS.award}</span>
          <div>
            ${hasText(cert.title) ? `<h3 class="cert-title">${escapeHtml(cert.title)}</h3>` : ''}
            ${
              hasText(cert.issuer) || hasText(cert.year)
                ? `<p class="cert-meta">${escapeHtml([cert.issuer, cert.year].filter(hasText).join(' • '))}</p>`
                : ''
            }
          </div>
        </article>`
        )
        .join('')}</div>`
    : '';

  const achHtml = hasAch
    ? `<div class="card ${!hasCerts ? 'span-full' : ''}">
        <div class="ach-head">${ICONS.trophy}<span>Highlights & Achievements</span></div>
        <ul class="bullet-list" style="margin-top:0">
          ${achievements
            .filter(hasText)
            .map((a) => `<li class="bullet-item"><span class="bullet-dot" aria-hidden="true"></span><span>${escapeHtml(a)}</span></li>`)
            .join('')}
        </ul>
      </div>`
    : '';

  return `
  <section id="credentials" class="section">
    <h2 class="section-eyebrow">${escapeHtml(heading)}</h2>
    <div class="grid-creds">${certsHtml}${achHtml}</div>
  </section>`;
}

function renderContact(profile) {
  if (!hasContactSection(profile)) return '';

  const linkedinUrl = safeExternalUrl(profile?.links?.linkedin);
  const githubUrl = safeExternalUrl(profile?.links?.github);
  const websiteUrl = safeExternalUrl(profile?.links?.website);
  const otherLinks = (profile?.links?.other || []).map(safeExternalUrl).filter(Boolean);

  const telHref = hasText(profile?.phone) ? profile.phone.replace(/\s+/g, '') : '';
  const year = new Date().getFullYear();

  return `
  <footer id="contact" class="site-footer">
    <div class="container footer-inner">
      <h2 class="section-eyebrow">Contact</h2>
      <p class="footer-title">Get in touch</p>

      <div class="contact-row">
        ${hasText(profile?.email) ? `<a class="contact-pill" href="mailto:${escapeHtml(profile.email)}">${ICONS.mail}<span>${escapeHtml(profile.email)}</span></a>` : ''}
        ${hasText(profile?.phone) ? `<a class="contact-pill" href="tel:${escapeHtml(telHref)}">${ICONS.phone}<span>${escapeHtml(profile.phone)}</span></a>` : ''}
        ${hasText(profile?.location) ? `<div class="contact-pill">${ICONS.mapPin}<span>${escapeHtml(profile.location)}</span></div>` : ''}
      </div>

      ${
        linkedinUrl || githubUrl || websiteUrl || otherLinks.length > 0
          ? `<div class="social-row">
              ${linkedinUrl ? `<a class="social-pill" href="${escapeHtml(linkedinUrl)}" target="_blank" rel="noreferrer">${ICONS.linkedin}<span>LinkedIn</span></a>` : ''}
              ${githubUrl ? `<a class="social-pill" href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">${ICONS.github}<span>GitHub</span></a>` : ''}
              ${websiteUrl ? `<a class="social-pill" href="${escapeHtml(websiteUrl)}" target="_blank" rel="noreferrer">${ICONS.globe}<span>Website</span></a>` : ''}
              ${otherLinks.map((url) => `<a class="social-pill" href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${ICONS.externalLink}<span>Link</span></a>`).join('')}
            </div>`
          : ''
      }

      <div class="copyright">
        ${hasText(profile?.name) ? `&copy; ${year} ${escapeHtml(profile.name)}` : `&copy; ${year}`}
      </div>
    </div>
  </footer>`;
}

/**
 * Generates a single self-contained portfolio.html string with inline CSS and JS.
 */
export function buildPortfolioHtml(profileData, options = {}) {
  const profile = profileData || {};
  const sections = getAvailableSections(profile);
  const title = hasText(profile.name) ? `${profile.name} — Portfolio` : 'Portfolio';
  const defaultDark = options.initialTheme === 'dark';

  const inlineScript = `
(function () {
  var root = document.documentElement;
  var storageKey = 'exported-portfolio-theme';
  var sunIcon = document.getElementById('theme-icon-sun');
  var moonIcon = document.getElementById('theme-icon-moon');
  var themeBtn = document.getElementById('theme-toggle');

  function applyTheme(dark) {
    root.classList.toggle('dark', dark);
    if (sunIcon) sunIcon.style.display = dark ? 'inline-flex' : 'none';
    if (moonIcon) moonIcon.style.display = dark ? 'none' : 'inline-flex';
    if (themeBtn) themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  var saved = null;
  try { saved = localStorage.getItem(storageKey); } catch (e) {}
  var initialDark = saved ? saved === 'dark' : ${defaultDark ? 'true' : 'false'};
  applyTheme(initialDark);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var nextDark = !root.classList.contains('dark');
      applyTheme(nextDark);
      try { localStorage.setItem(storageKey, nextDark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  var menuBtn = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var openIcon = document.getElementById('menu-icon-open');
  var closeIcon = document.getElementById('menu-icon-close');

  function setMenuOpen(open) {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (openIcon) openIcon.style.display = open ? 'none' : 'inline-flex';
    if (closeIcon) closeIcon.style.display = open ? 'inline-flex' : 'none';
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      setMenuOpen(!mobileMenu.classList.contains('open'));
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenuOpen(false); });
    });
  }
})();`;

  return `<!doctype html>
<html lang="en"${defaultDark ? ' class="dark"' : ''}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>${STYLES}</style>
</head>
<body>
  ${renderNavbar(profile, sections)}
  ${renderHero(profile)}
  <main class="container main-sections">
    ${renderAbout(profile.about)}
    ${renderExperience(profile.experience)}
    ${renderProjects(profile.projects)}
    ${renderSkills(profile.skills)}
    ${renderEducation(profile.education)}
    ${renderCertifications(profile.certifications, profile.achievements)}
  </main>
  ${renderContact(profile)}
  <script>${inlineScript}</script>
</body>
</html>
`;
}
