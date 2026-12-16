import { type MouseEvent, useEffect, useState } from 'react';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import { portfolioData } from '../data/portfolio';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { label: 'Education', href: '#education' },
  { label: 'Publications', href: '#publications' },
  { label: 'Recent Work', href: '#recent-work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'References', href: '#references' },
  { label: 'Contact', href: '#contact' },
];

export function Header({ isDark, onToggleTheme }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cvDownloading, setCvDownloading] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    let rafId = 0;

    function updateOnScroll() {
      rafId = 0;
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 12);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0);

      const offset = 120;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.querySelector(item.href);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = item.href;
          }
        }
      }
      setActiveSection(current);
    }

    function handleScroll() {
      if (!rafId) {
        rafId = requestAnimationFrame(updateOnScroll);
      }
    }

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  async function handleDownloadCv(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (cvDownloading) return;
    setCvDownloading(true);

    try {
      const response = await fetch(portfolioData.meta.resumePdfUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const buffer = await response.arrayBuffer();
      const header = new Uint8Array(buffer.slice(0, 4));
      const isPdf = header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46;
      if (!isPdf) {
        throw new Error('Invalid PDF payload');
      }

      const blob = new Blob([buffer], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = portfolioData.meta.resumeDownloadFilename;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = portfolioData.meta.resumePdfUrl;
      fallbackLink.download = portfolioData.meta.resumeDownloadFilename;
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    } finally {
      setCvDownloading(false);
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-shadow duration-300 ${
        isScrolled
          ? 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090D16]/95 shadow-sm shadow-slate-900/5 dark:shadow-black/25'
          : 'border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#090D16]/90'
      }`}
    >
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded"
        >
          {portfolioData.profile.name}
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`hover:text-teal-700 dark:hover:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded ${
                  isActive ? 'text-teal-700 dark:text-teal-300 underline underline-offset-4' : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <a
            href={portfolioData.meta.resumePdfUrl}
            download={portfolioData.meta.resumeDownloadFilename}
            onClick={handleDownloadCv}
            aria-label="Download CV"
            className="inline-flex items-center gap-1.5 text-teal-700 dark:text-teal-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 rounded"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{cvDownloading ? 'Downloading...' : 'Download CV'}</span>
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320] px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-3 text-base font-medium rounded-lg transition-colors ${
                  activeSection === item.href
                    ? 'text-teal-700 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/30'
                    : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href={portfolioData.meta.resumePdfUrl}
              download={portfolioData.meta.resumeDownloadFilename}
              onClick={(e) => {
                setMobileMenuOpen(false);
                void handleDownloadCv(e);
              }}
              className="px-3 py-3 inline-flex items-center gap-2 text-base font-medium text-teal-700 dark:text-teal-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{cvDownloading ? 'Downloading...' : 'Download CV'}</span>
            </a>
          </nav>
        </div>
      )}

      <div
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollProgress})` }}
        className="h-[2px] w-full origin-left bg-teal-600 dark:bg-teal-400 transition-transform duration-100 ease-out"
      />
    </header>
  );
}
