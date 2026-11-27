import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Eye, Github, Mail, MapPin, Phone } from 'lucide-react';
import { portfolioData } from './data/portfolio';
import { Header } from './components/Header';
import { ResumeModal } from './components/ResumeModal';
import { ContactSection } from './components/ContactSection';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [resumeModalOpen, setResumeModalOpen] = useState<boolean>(false);
  const [photoError, setPhotoError] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isDark]);

  const githubEditUrl = `${portfolioData.meta.githubRepoUrl.replace(/\/$/, '')}/edit/main/${portfolioData.meta.editFilePath}`;
  const authorToHighlight = portfolioData.meta.highlightedAuthor || 'Mandal, S.A.';

  function renderHighlightedCitation(citation: string) {
    if (!authorToHighlight || !citation.includes(authorToHighlight)) {
      return citation;
    }
    const parts = citation.split(authorToHighlight);
    return parts.map((part, idx) => (
      <span key={idx}>
        {part}
        {idx < parts.length - 1 && (
          <strong className="font-bold text-teal-800 dark:text-teal-300 underline decoration-teal-600/55 dark:decoration-teal-400/55 underline-offset-4">
            {authorToHighlight}
          </strong>
        )}
      </span>
    ));
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100">
      <Header isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />

      <main className="flex-1">
        {/* Hero / Header & About Me — strictly from CV */}
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-start justify-between gap-5 sm:gap-6">
                  <div className="space-y-2 min-w-0">
                    <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                      {portfolioData.profile.role}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {portfolioData.profile.name}
                    </h1>
                    <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
                      {portfolioData.profile.institution} · {portfolioData.profile.address}
                    </p>
                  </div>

                  {/* Passport-size profile photo beside name */}
                  <div className="w-[88px] sm:w-[105px] aspect-[5/6] shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800">
                    {!photoError ? (
                      <img
                        src={portfolioData.profile.photoUrl}
                        alt={portfolioData.profile.name}
                        referrerPolicy="no-referrer"
                        onError={() => setPhotoError(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-slate-600 dark:text-slate-300">
                        SAM
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    About Me
                  </h2>
                  <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-[68ch]">
                    {portfolioData.profile.about}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={portfolioData.meta.resumePdfUrl}
                    download={portfolioData.meta.resumeDownloadFilename}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download CV (PDF)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setResumeModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>Preview CV</span>
                  </button>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-teal-700 dark:text-teal-300 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Contact</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Direct CV Contact Card */}
              <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 text-sm">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
                  Contact Details
                </h2>

                <div className="space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Phone</div>
                      <a
                        href={`tel:${portfolioData.profile.phone.replace(/[^+\d]/g, '')}`}
                        className="font-medium text-slate-900 dark:text-slate-100 hover:text-teal-700 dark:hover:text-teal-300 tabular-nums"
                      >
                        {portfolioData.profile.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Email ID</div>
                      <a
                        href={`mailto:${portfolioData.profile.email}`}
                        className="font-medium text-slate-900 dark:text-slate-100 hover:text-teal-700 dark:hover:text-teal-300 break-all"
                      >
                        {portfolioData.profile.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Location</div>
                      <div className="text-slate-700 dark:text-slate-300 leading-snug">
                        {portfolioData.profile.address}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <a
                    href={portfolioData.profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-teal-700 dark:text-teal-300 hover:underline underline-offset-4"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Work Experience & Project — strictly from CV */}
        <section id="experience" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Work Experience
            </h2>

            <div className="space-y-6">
              {portfolioData.experience.map((exp) => (
                <article
                  key={`${exp.organization}-${exp.duration}`}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                        {exp.organization}
                      </h3>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">
                        Position: {exp.position}
                      </p>
                    </div>
                    <span className="text-sm font-mono text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                      Duration: {exp.duration}
                    </span>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Project</dt>
                      <dd className="mt-1 font-medium text-slate-900 dark:text-white leading-relaxed">
                        {exp.project}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Sponsor</dt>
                      <dd className="mt-1 text-slate-800 dark:text-slate-200">{exp.sponsor}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">PI</dt>
                      <dd className="mt-1 text-slate-800 dark:text-slate-200">{exp.pi}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Conference Publications — strictly from CV */}
        <section id="publications" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Conference Publications
            </h2>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {portfolioData.publications.map((pub) => (
                <article key={pub.number} className="py-6 flex items-start gap-4 sm:gap-6">
                  <span className="text-base sm:text-lg font-mono font-medium text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                    {pub.number}.
                  </span>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                    {renderHighlightedCitation(pub.citation)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Software Skills — strictly from CV */}
        <section className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Education */}
            <div id="education" className="lg:col-span-8 space-y-6 scroll-mt-20">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Education
              </h2>

              <div className="space-y-4">
                {portfolioData.education.map((edu) => (
                  <div
                    key={edu.degree}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-1.5"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {edu.degree}
                    </h3>
                    {edu.subject && (
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-medium">Subject:</span> {edu.subject}
                      </p>
                    )}
                    {edu.board && (
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-medium">Board:</span> {edu.board}
                      </p>
                    )}
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Institution:</span> {edu.institution}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Software Skills */}
            <div id="skills" className="lg:col-span-4 space-y-6 scroll-mt-20">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Software Skills
              </h2>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm sm:text-base">
                  {portfolioData.softwareSkills.map((skill) => (
                    <li key={skill} className="py-3 first:pt-0 last:pb-0 font-medium text-slate-800 dark:text-slate-200">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Form & Direct Info */}
        <ContactSection />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] py-8">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-800 dark:text-slate-200">
            {portfolioData.profile.name}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={portfolioData.meta.resumePdfUrl}
              download={portfolioData.meta.resumeDownloadFilename}
              className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download CV</span>
            </a>
            <a
              href={githubEditUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Data on GitHub</span>
            </a>
          </div>
        </div>
      </footer>

      <ResumeModal isOpen={resumeModalOpen} onClose={() => setResumeModalOpen(false)} />
    </div>
  );
}
