import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { portfolioData, type RecentWorkItem } from '../data/portfolio';
import { ScrollReveal } from './ScrollReveal';

export function RecentWorkSection() {
  const [activePoster, setActivePoster] = useState<RecentWorkItem | null>(null);
  const items = portfolioData.recentWork || [];

  useEffect(() => {
    if (!activePoster) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActivePoster(null);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePoster]);

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="recent-work" className="py-14 sm:py-16 border-t border-slate-200 dark:border-slate-800 scroll-mt-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Recent Work
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item, idx) => (
            <ScrollReveal key={item.id} delay={idx * 0.08}>
              <article className="h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => setActivePoster(item)}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`View poster: ${item.title}`}
                  className="group relative w-full bg-slate-100 dark:bg-[#0D1320] overflow-hidden cursor-zoom-in select-none text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-contain p-2 sm:p-3 select-none pointer-events-none transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                  </div>
                  <div className="absolute inset-0 z-10" aria-hidden="true" />
                  <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/80 text-white text-xs font-medium backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View</span>
                  </span>
                </button>

                <div className="p-5 space-y-1.5 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-300">
                    {item.id}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.venue}
                  </p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {activePoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePoster.title}
          onClick={() => setActivePoster(null)}
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
            className="relative w-full max-w-4xl max-h-[92vh] rounded-2xl border border-slate-700 bg-white dark:bg-[#111827] flex flex-col overflow-hidden"
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-mono font-medium text-teal-700 dark:text-teal-300">
                  {activePoster.id}
                </p>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {activePoster.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActivePoster(null)}
                aria-label="Close poster preview"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex-1 overflow-auto bg-slate-100 dark:bg-[#090D16] p-3 sm:p-5 select-none">
              <div className="relative mx-auto w-fit">
                <img
                  src={activePoster.imageUrl}
                  alt={activePoster.title}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  className="max-w-full h-auto mx-auto rounded-lg select-none pointer-events-none"
                />
                <div className="absolute inset-0 z-10" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
