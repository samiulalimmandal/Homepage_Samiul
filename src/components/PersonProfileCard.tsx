import type { ReferenceItem } from '../data/portfolio';

export function PersonProfileCard({ person }: { person: ReferenceItem }) {
  const hasLinks = Boolean(
    person.googleScholarUrl ||
      person.researchGateUrl ||
      person.orcidUrl ||
      person.webOfScienceUrl ||
      person.linkedinUrl
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-3 text-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {person.number && (
              <span className="font-mono text-teal-700 dark:text-teal-300 tabular-nums">{person.number}.</span>
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{person.name}</h3>
          </div>
          <p className="font-medium text-slate-700 dark:text-slate-300">{person.title}</p>
          <p className="text-slate-600 dark:text-slate-400">
            {person.department}, {person.institution}
          </p>
        </div>

        {person.photoUrl && (
          <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-200 dark:bg-slate-800">
            <img
              src={person.photoUrl}
              alt={person.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-slate-700 dark:text-slate-300">
        <p>
          <span className="text-slate-500 dark:text-slate-400">Email: </span>
          <a
            href={`mailto:${person.email}`}
            className="text-teal-700 dark:text-teal-300 hover:underline underline-offset-4 break-all"
          >
            {person.email}
          </a>
        </p>
        <p className="tabular-nums">
          <span className="text-slate-500 dark:text-slate-400">Mob: </span>
          <a
            href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}
            className="hover:text-teal-700 dark:hover:text-teal-300"
          >
            {person.phone}
          </a>
        </p>

        {hasLinks && (
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            {person.googleScholarUrl && (
              <a
                href={person.googleScholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Google Scholar — ${person.name}`}
                aria-label={`Open Google Scholar profile for ${person.name}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path fill="#4285F4" d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z" />
                  <path fill="#356AC3" d="M12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />
                  <path fill="#A0C3FF" d="M12 10a7 7 0 0 0-6.32 4h12.64A7 7 0 0 0 12 10z" />
                  <path fill="#76A7FA" d="M12 14a7 7 0 0 0-6.32 0h12.64A7 7 0 0 0 12 14z" opacity=".5" />
                </svg>
              </a>
            )}

            {person.researchGateUrl && (
              <a
                href={person.researchGateUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`ResearchGate — ${person.name}`}
                aria-label={`Open ResearchGate profile for ${person.name}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <rect width="24" height="24" rx="4" fill="#00CCBB" />
                  <path
                    fill="#FFFFFF"
                    d="M10.4 12.6c1.2-.3 2-1.2 2-2.5 0-1.7-1.2-2.8-3.3-2.8H5.6v9.4h2v-3.8h1.1l2.2 3.8h2.2l-2.7-4.1zm-2.8-1.4V9h1.4c.9 0 1.4.4 1.4 1.1s-.5 1.1-1.4 1.1H7.6zm9.8 1.3c0 1.5-.9 2.4-2.1 2.4-1.3 0-2.1-1-2.1-2.6 0-1.6.8-2.6 2.1-2.6.9 0 1.6.4 1.9 1.2l1.6-.7c-.6-1.3-1.8-2.1-3.5-2.1-2.3 0-4 1.7-4 4.2s1.6 4.2 3.9 4.2c2.2 0 3.7-1.4 3.7-4v-.7h-3.6v1.5h2.1v.2z"
                  />
                </svg>
              </a>
            )}

            {person.orcidUrl && (
              <a
                href={person.orcidUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`ORCID — ${person.name}`}
                aria-label={`Open ORCID profile for ${person.name}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <circle cx="12" cy="12" r="11" fill="#A6CE39" />
                  <path fill="#FFFFFF" d="M8.4 16.8H6.9V8.7h1.5v8.1zm-.75-9.2a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9zm3.15 1.1h3.2c3 0 4.6 1.8 4.6 4.05 0 2.35-1.7 4.05-4.65 4.05H10.8V8.7zm1.5 1.3v5.5h1.55c2.2 0 3.2-1.2 3.2-2.75 0-1.6-1.05-2.75-3.25-2.75H12.3z" />
                </svg>
              </a>
            )}

            {person.webOfScienceUrl && (
              <a
                href={person.webOfScienceUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Web of Science — ${person.name}`}
                aria-label={`Open Web of Science profile for ${person.name}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <rect width="24" height="24" rx="4" fill="#5E33BF" />
                  <text
                    x="12"
                    y="15.2"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="system-ui, sans-serif"
                  >
                    WoS
                  </text>
                </svg>
              </a>
            )}

            {person.linkedinUrl && (
              <a
                href={person.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`LinkedIn — ${person.name}`}
                aria-label={`Open LinkedIn profile for ${person.name}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <rect width="24" height="24" rx="4" fill="#0A66C2" />
                  <path
                    fill="#FFFFFF"
                    d="M7.12 9.5H4.43v8.69h2.69V9.5zM5.78 5.31a1.56 1.56 0 1 0 0 3.12 1.56 1.56 0 0 0 0-3.12zm13.79 7.64c0-2.66-1.42-3.9-3.31-3.9a2.86 2.86 0 0 0-2.59 1.43V9.5h-2.69c.04.76 0 8.69 0 8.69h2.69v-4.85c0-.26.02-.52.1-.71.21-.52.68-1.06 1.48-1.06 1.04 0 1.46.8 1.46 1.97v4.65h2.86v-5.24z"
                  />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
