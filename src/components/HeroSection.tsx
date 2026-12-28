import { useState, type PointerEvent } from 'react';
import { ArrowRight, ShieldCheck, SlidersHorizontal, FileCheck2 } from 'lucide-react';
import { ClarityEngine3D } from './ClarityEngine3D';
import { RippleButton } from './RippleButton';

interface HeroSectionProps {
  onStartBuilding: () => void;
  onExploreWorkflow: () => void;
}

const HEADLINE_WORDS: Array<{ text: string; highlight?: boolean }> = [
  { text: 'Turn' },
  { text: 'Unclear' },
  { text: 'Requests' },
  { text: 'Into' },
  { text: 'Clear', highlight: true },
  { text: 'Project', highlight: true },
  { text: 'Briefs.', highlight: true },
];

const AMBIENT_PARTICLES = [
  { top: '16%', left: '12%', size: 3, delay: '0s', color: '#B8F45A' },
  { top: '34%', left: '46%', size: 2, delay: '1.8s', color: '#8057FF' },
  { top: '68%', left: '8%', size: 2.5, delay: '3.2s', color: '#477BFF' },
  { top: '22%', left: '82%', size: 2, delay: '0.9s', color: '#B8F45A' },
  { top: '78%', left: '54%', size: 3, delay: '2.4s', color: '#8057FF' },
  { top: '52%', left: '92%', size: 2, delay: '4.1s', color: '#477BFF' },
];

export function HeroSection({ onStartBuilding, onExploreWorkflow }: HeroSectionProps) {
  const [pointerGlow, setPointerGlow] = useState({ x: 32, y: 38, active: false });

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <section
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointerGlow((p) => ({ ...p, active: false }))}
      className="relative overflow-hidden bg-[#080E1D] text-[#F5F7FF] border-b border-white/[0.06] scroll-mt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark-grid-bg opacity-70"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 82%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: pointerGlow.active ? 1 : 0,
          background: `radial-gradient(620px circle at ${pointerGlow.x}% ${pointerGlow.y}%, rgba(184,244,90,0.08), rgba(128,87,255,0.07) 38%, transparent 72%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="ambient-aura pointer-events-none absolute -left-32 top-8 h-[280px] w-[280px] sm:h-[440px] sm:w-[440px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(128,87,255,0.16) 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="ambient-aura pointer-events-none absolute right-[-80px] top-[-60px] h-[300px] w-[300px] sm:h-[520px] sm:w-[520px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(71,123,255,0.13) 0%, rgba(184,244,90,0.06) 45%, transparent 72%)',
          animationDelay: '2.5s',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block overflow-hidden">
        {AMBIENT_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="particle-dot absolute rounded-full"
            style={{ top: p.top, left: p.left, width: p.size, height: p.size, backgroundColor: p.color, animationDelay: p.delay, opacity: 0.3 }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 min-w-0">
            <p className="hero-fade-in font-mono text-[11px] sm:text-xs font-medium tracking-[0.06em] text-[#B8F45A] break-words" style={{ animationDelay: '0.05s' }}>
              Clarity Before Complexity · Requirement Intelligence
            </p>

            <h1
              className="font-display font-bold leading-[1.08] tracking-[-0.03em] text-[#F5F7FF]"
              style={{ fontSize: 'clamp(1.95rem, 5vw, 3.9rem)', textWrap: 'balance' }}
            >
              {HEADLINE_WORDS.map((word, index) => (
                <span
                  key={`${word.text}-${index}`}
                  className={`hero-word mr-[0.25em] ${word.highlight ? 'hero-gradient-text' : 'text-[#F5F7FF]'}`}
                  style={{ animationDelay: `${0.14 + index * 0.08}s` }}
                >
                  {word.text}
                </span>
              ))}
            </h1>

            <p
              className="hero-fade-in max-w-[54ch] leading-[1.68] text-[#A5AEC3]"
              style={{ fontSize: 'clamp(0.95rem, 1.3vw, 1.125rem)', animationDelay: '0.58s' }}
            >
              Stop guessing what your client means. Extract requirements, uncover missing
              decisions, and transform informal conversations into clear, structured project
              briefs.
            </p>

            <div className="hero-fade-in flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5" style={{ animationDelay: '0.7s' }}>
              <RippleButton
                type="button"
                onClick={onStartBuilding}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-lg btn-electric px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080E1D] cursor-pointer"
              >
                Start Building Clarity
                <ArrowRight className="arrow-slide h-4 w-4" />
              </RippleButton>

              <RippleButton
                type="button"
                rippleTone="light"
                onClick={onExploreWorkflow}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center rounded-lg border border-white/15 bg-[#111A2E]/70 px-6 py-3 text-sm font-medium text-[#F5F7FF] whitespace-nowrap shrink-0 hover:border-[#8057FF]/60 hover:bg-[#111A2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8057FF] cursor-pointer"
              >
                Explore How It Works
              </RippleButton>
            </div>

            <div className="hero-fade-in flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-white/[0.08] pt-5 text-xs font-medium tracking-[0.01em] text-[#A5AEC3]" style={{ animationDelay: '0.82s' }}>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
                Evidence-first.
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#B8F45A]" />
                Human-controlled.
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <FileCheck2 className="h-3.5 w-3.5 text-[#8057FF]" />
                Structured.
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <ClarityEngine3D />
          </div>
        </div>
      </div>
    </section>
  );
}
