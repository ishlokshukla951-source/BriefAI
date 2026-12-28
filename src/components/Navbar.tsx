import { useEffect, useMemo, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useActiveSection } from '../hooks/useScrollReveal';
import { RippleButton } from './RippleButton';

interface NavbarProps {
  onStartAnalyzing: () => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'workspace', label: 'Workspace', href: '#workspace' },
  { id: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  { id: 'features', label: 'Features', href: '#features' },
];

export function Navbar({ onStartAnalyzing }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sectionIds = useMemo(() => NAV_LINKS.map((l) => l.id), []);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-200 ${
          scrolled
            ? 'bg-[#080E1D]/90 backdrop-blur-xl border-b border-white/[0.09] shadow-[0_12px_36px_-18px_rgba(0,0,0,0.8)]'
            : 'bg-[#080E1D]/78 backdrop-blur-md border-b border-white/[0.06]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#home"
            className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded-lg pr-1"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B8F45A]/35 bg-[#111A2E] shadow-[0_0_20px_-6px_rgba(184,244,90,0.45)]">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0">
                <path d="M5 7H19" stroke="#34D399" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M5 12H15" stroke="#8057FF" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M5 17H11" stroke="#477BFF" strokeWidth="2.1" strokeLinecap="round" />
                <rect x="16.5" y="15" width="3.5" height="3.5" rx="1" fill="#B8F45A" />
              </svg>
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F5F7FF]">
              BriefReady
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-8 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex min-h-[40px] items-center py-1 whitespace-nowrap shrink-0 transition-colors duration-150 after:absolute after:bottom-1 after:left-0 after:h-[1.5px] after:rounded-full after:bg-[#B8F45A] after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded-sm ${
                    active ? 'text-[#F5F7FF] after:w-full' : 'text-[#A5AEC3] hover:text-[#F5F7FF] after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <RippleButton
              type="button"
              onClick={onStartAnalyzing}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg btn-electric px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080E1D] cursor-pointer"
            >
              Start Analyzing
            </RippleButton>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-white/12 bg-[#111A2E]/90 text-[#F5F7FF] hover:border-[#B8F45A]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-in Mobile Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        className={`md:hidden fixed inset-0 z-[70] transition-opacity duration-250 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-[#040710]/72 backdrop-blur-sm"
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation drawer"
          className={`absolute inset-y-0 right-0 flex w-[min(84vw,320px)] flex-col border-l border-white/[0.1] bg-[#0B1224] shadow-[-20px_0_60px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#B8F45A]/35 bg-[#111A2E]">
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M5 7H19" stroke="#34D399" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M5 12H15" stroke="#8057FF" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M5 17H11" stroke="#477BFF" strokeWidth="2.1" strokeLinecap="round" />
                  <rect x="16.5" y="15" width="3.5" height="3.5" rx="1" fill="#B8F45A" />
                </svg>
              </span>
              <span className="font-display text-sm font-bold text-[#F5F7FF]">Navigation</span>
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.1] bg-[#111A2E] text-[#A5AEC3] hover:border-[#B8F45A]/45 hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
            {NAV_LINKS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] ${
                    active
                      ? 'border border-[#B8F45A]/30 bg-[#B8F45A]/12 text-[#B8F45A]'
                      : 'border border-transparent text-[#A5AEC3] hover:bg-white/[0.05] hover:text-[#F5F7FF]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowRight className={`h-4 w-4 ${active ? 'text-[#B8F45A]' : 'text-[#55617A]'}`} />
                </a>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.08] p-4 space-y-3">
            <RippleButton
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartAnalyzing();
              }}
              className="btn-electric inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer"
            >
              Start Analyzing
              <ArrowRight className="h-4 w-4" />
            </RippleButton>
            <p className="text-center text-[11px] text-[#7A86A0]">
              Stateless workspace · No login required
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
