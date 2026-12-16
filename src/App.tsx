import { useEffect, useState } from 'react';
import { portfolioData } from './data/portfolio';
import { Header } from './components/Header';
import { ContactSection } from './components/ContactSection';
import { PersonProfileCard } from './components/PersonProfileCard';
import { RecentWorkSection } from './components/RecentWorkSection';
import { GeospatialFootprintSection } from './components/GeospatialFootprintSection';
import { ScrollReveal } from './components/ScrollReveal';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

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
        {/* Header & Summary — strictly from CV */}
        <section className="py-12 sm:py-16 lg:py-20">
          <ScrollReveal immediate className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-start justify-between gap-5 sm:gap-8">
                <div className="space-y-2 min-w-0">
                  <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                    {portfolioData.profile.role}
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {portfolioData.profile.name}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
                    {portfolioData.profile.institutionUrl ? (
                      <a
                        href={portfolioData.profile.institutionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4"
                      >
                        {portfolioData.profile.institution}
                      </a>
                    ) : (
                      portfolioData.profile.institution
                    )}{' '}
                    · {portfolioData.profile.address}
                  </p>
                </div>

                {/* Passport-size profile photo beside name */}
                <div className="w-[88px] sm:w-[108px] aspect-[5/6] shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800">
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
                  Summary
                </h2>
                <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-[78ch]">
                  {portfolioData.profile.summary}
                </p>
              </div>
            </ScrollReveal>
          </section>

          {/* Education — strictly from CV */}
          <section id="education" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
            <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <ScrollReveal>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Education
                </h2>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {portfolioData.education.map((edu, idx) => (
                  <ScrollReveal key={edu.degree} delay={idx * 0.06}>
                    <div className="h-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-1.5">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {edu.degree}
                      </h3>
                      {edu.subject && (
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-medium">Subject:</span> {edu.subject}
                        </p>
                      )}
                      {edu.department && (
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-medium">Department:</span>{' '}
                          {edu.departmentUrl ? (
                            <a
                              href={edu.departmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-teal-700 dark:text-teal-300 hover:underline underline-offset-4"
                            >
                              {edu.department}
                            </a>
                          ) : (
                            edu.department
                          )}
                        </p>
                      )}
                      {edu.board && (
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-medium">Board:</span> {edu.board}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">Institution:</span>{' '}
                        {edu.institutionUrl ? (
                          <a
                            href={edu.institutionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-700 dark:text-teal-300 hover:underline underline-offset-4"
                          >
                            {edu.institution}
                          </a>
                        ) : (
                          edu.institution
                        )}
                      </p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Conference Publications — strictly from CV */}
          <section id="publications" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
            <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <ScrollReveal>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Conference Publications
                </h2>
              </ScrollReveal>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {portfolioData.publications.map((pub, idx) => (
                  <ScrollReveal key={pub.number} delay={idx * 0.07}>
                    <article className="py-6 flex items-start gap-4 sm:gap-6">
                      <span className="text-base sm:text-lg font-mono font-medium text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                        {pub.number}.
                      </span>
                      <p className="text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                        {renderHighlightedCitation(pub.citation)}
                      </p>
                    </article>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* My Recent Work — View-Only Research Posters */}
          <RecentWorkSection />

          {/* Geospatial Footprint — Interactive Map */}
          <GeospatialFootprintSection />

          {/* Work Experience & Project — strictly from CV */}
          <section id="experience" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
            <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <ScrollReveal>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Work Experience
                </h2>
              </ScrollReveal>

              <div className="space-y-6">
                {portfolioData.experience.map((exp, idx) => (
                  <ScrollReveal key={`${exp.organization}-${exp.duration}`} delay={idx * 0.07}>
                    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                            {exp.position}
                          </h3>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">
                            {exp.organization}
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
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Software Skills & Programming Languages — strictly from CV */}
          <section id="skills" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
            <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <ScrollReveal className="space-y-5">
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
              </ScrollReveal>

              <ScrollReveal delay={0.08} className="space-y-5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Programming Languages
                </h2>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
                  <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm sm:text-base">
                    {portfolioData.programmingLanguages.map((lang) => (
                      <li key={lang} className="py-3 first:pt-0 last:pb-0 font-medium text-slate-800 dark:text-slate-200">
                        {lang}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          {/* References — strictly from CV */}
          <section id="references" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
            <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <ScrollReveal>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  References
                </h2>
              </ScrollReveal>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {portfolioData.references.map((ref, idx) => (
                  <ScrollReveal key={ref.name} delay={idx * 0.06}>
                    <PersonProfileCard person={ref} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* Contact Form & Direct Info */}
          <ContactSection />
        </main>

        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] py-8">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
            <p className="font-medium text-slate-700 dark:text-slate-300">
              &copy; {new Date().getFullYear()} {portfolioData.profile.name} | Geospatial Science &amp; Geo-Hazard Research
            </p>
          </div>
        </footer>
      </div>
  );
}
