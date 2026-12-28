import { useEffect, useState, useRef, type PointerEvent } from 'react';
import { RotateCcw, Check, AlertTriangle, HelpCircle } from 'lucide-react';

type EngineStage = 'raw' | 'analysis' | 'brief';

const STAGES: Array<{ id: EngineStage; label: string }> = [
  { id: 'raw', label: 'Raw Message' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'brief', label: 'Structured Brief' },
];

const RAW_FRAGMENTS = [
  {
    id: 'f1',
    text: '"mobile first, works on phones..."',
    scatterTransform: 'translate3d(-155px, -110px, 40px) rotate(-6deg)',
    alignedTransform: 'translate3d(-148px, -124px, -25px) rotate(-2deg) scale(0.86)',
  },
  {
    id: 'f2',
    text: '"maybe French later in phase 1?"',
    scatterTransform: 'translate3d(135px, -85px, 60px) rotate(5deg)',
    alignedTransform: 'translate3d(152px, -96px, -30px) rotate(2deg) scale(0.84)',
  },
  {
    id: 'f3',
    text: '"budget around last year’s..."',
    scatterTransform: 'translate3d(-135px, 118px, 50px) rotate(4deg)',
    alignedTransform: 'translate3d(-138px, 128px, -35px) rotate(-1deg) scale(0.82)',
  },
  {
    id: 'f4',
    text: '"live a few days before trade show"',
    scatterTransform: 'translate3d(118px, 115px, 44px) rotate(-5deg)',
    alignedTransform: 'translate3d(136px, 122px, -30px) rotate(1.5deg) scale(0.84)',
  },
];

export function ClarityEngine3D() {
  const [stage, setStage] = useState<EngineStage>('raw');
  const [autoCycleKey, setAutoCycleKey] = useState(0);
  const [tilt, setTilt] = useState({ rx: 4, ry: -6 });
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStage('raw');
    const t1 = window.setTimeout(() => setStage('analysis'), 900);
    const t2 = window.setTimeout(() => setStage('brief'), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [autoCycleKey]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 10 + 3).toFixed(2)),
      ry: Number((px * 14 - 4).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 4, ry: -6 });
  };

  const isRaw = stage === 'raw';
  const isAnalysis = stage === 'analysis';
  const isBrief = stage === 'brief';

  return (
    <div className="w-full" data-testid="clarity-engine" data-stage={stage}>
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="clarity-stage glass-panel relative hidden lg:flex h-[476px] w-full items-center justify-center rounded-2xl overflow-hidden select-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dark-grid-bg opacity-80"
          style={{
            maskImage: 'radial-gradient(ellipse at center, black 36%, transparent 82%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 36%, transparent 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="ai-scan-beam pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background: isAnalysis
              ? 'linear-gradient(180deg, transparent, rgba(128,87,255,0.16) 50%, rgba(184,244,90,0.09) 70%, transparent)'
              : 'linear-gradient(180deg, transparent, rgba(71,123,255,0.09) 55%, transparent)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-72 w-72 rounded-full transition-all duration-700"
          style={{
            background: isBrief
              ? 'radial-gradient(circle, rgba(184,244,90,0.2) 0%, rgba(71,123,255,0.14) 45%, transparent 72%)'
              : isAnalysis
              ? 'radial-gradient(circle, rgba(128,87,255,0.28) 0%, rgba(71,123,255,0.15) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(71,123,255,0.18) 0%, rgba(128,87,255,0.12) 45%, transparent 72%)',
          }}
        />

        <div className="clarity-scene relative flex h-full w-full items-center justify-center" style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}>
          <svg aria-hidden="true" viewBox="0 0 540 440" className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700" style={{ opacity: isRaw ? 0.18 : 0.78 }}>
            <path d="M 270 220 C 215 160, 170 130, 128 118" fill="none" stroke="#34D399" strokeWidth="1.25" className="connector-dash" />
            <path d="M 270 220 C 330 165, 365 165, 412 162" fill="none" stroke="#FF7D6E" strokeWidth="1.25" className="connector-dash" />
            <path d="M 270 220 C 250 285, 215 320, 184 338" fill="none" stroke="#8057FF" strokeWidth="1.25" className="connector-dash" />
          </svg>

          <div
            className="clarity-core relative flex h-28 w-28 items-center justify-center"
            style={{
              transform: isAnalysis ? 'scale(1.12) translateZ(36px)' : isBrief ? 'scale(0.95) translateZ(20px)' : 'scale(1) translateZ(12px)',
              transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="clarity-ring-a absolute h-44 w-44 rounded-full border border-[#B8F45A]/30" aria-hidden="true" />
            <div className="clarity-ring-b absolute h-56 w-56 rounded-full border border-[#8057FF]/30" aria-hidden="true" />
            <div className="absolute h-20 w-20 rounded-xl border border-[#477BFF]/40 bg-[#111A2E]/70" style={{ transform: 'translateZ(-18px) rotate(45deg)' }} />
            <div className="absolute h-20 w-20 rounded-xl border border-[#B8F45A]/75 bg-[#080E1D]/92 shadow-[0_0_40px_rgba(184,244,90,0.22),0_0_60px_rgba(128,87,255,0.18)] flex items-center justify-center" style={{ transform: 'translateZ(12px) rotate(45deg)' }}>
              <div className="flex flex-col items-center justify-center text-center" style={{ transform: 'rotate(-45deg)' }}>
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#B8F45A]">
                  {isRaw ? 'INPUT' : isAnalysis ? 'PARSING' : 'READY'}
                </span>
                <span className="font-display text-xs font-bold text-[#F5F7FF] mt-0.5">Engine</span>
              </div>
            </div>
            <div className="absolute h-16 w-16 rounded-lg border border-white/20 bg-white/[0.04]" style={{ transform: 'translateZ(30px) rotate(45deg)' }} />
          </div>

          {RAW_FRAGMENTS.map((frag) => (
            <div
              key={frag.id}
              className="pointer-events-none absolute max-w-[190px] rounded-lg border border-white/12 bg-[#111A2E]/92 backdrop-blur-md px-2.5 py-1.5 font-mono text-[10px] leading-snug text-[#A5AEC3] shadow-xl transition-all duration-700 ease-out"
              style={{ transform: isRaw ? frag.scatterTransform : frag.alignedTransform, opacity: isRaw ? 0.96 : isAnalysis ? 0.5 : 0.2 }}
            >
              {frag.text}
            </div>
          ))}

          <div
            className="clarity-card-a absolute left-3 xl:left-5 top-6 xl:top-8 w-[190px] xl:w-[216px] rounded-xl border border-[#34D399]/35 bg-[#080E1D]/92 backdrop-blur-md p-3 xl:p-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.55)] transition-all duration-700 ease-out"
            style={{
              transform: isRaw ? 'translate3d(-34px, -22px, -40px) scale(0.84) rotate(-5deg)' : isAnalysis ? 'translate3d(-6px, -6px, 28px) scale(0.96) rotate(-1deg)' : 'translate3d(0px, 0px, 44px) scale(1) rotate(-1deg)',
              opacity: isRaw ? 0.14 : 1,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#34D399]">
                <Check className="h-3 w-3" />
                CONFIRMED
              </span>
              <span className="font-mono text-[10px] text-[#A5AEC3]">C-01</span>
            </div>
            <p className="mt-2 text-xs font-medium leading-snug text-[#F5F7FF]">Mobile-first layout optimized for booth QR traffic.</p>
            <p className="mt-2 border-t border-white/[0.08] pt-1.5 font-mono text-[9px] text-[#A5AEC3] truncate">Verified quote · Exact match</p>
          </div>

          <div
            className="clarity-card-b absolute right-3 xl:right-4 top-20 xl:top-24 w-[190px] xl:w-[216px] rounded-xl border border-[#FF7D6E]/35 bg-[#080E1D]/92 backdrop-blur-md p-3 xl:p-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.55)] transition-all duration-700 ease-out"
            style={{
              transform: isRaw ? 'translate3d(38px, 12px, -36px) scale(0.84) rotate(5deg)' : isAnalysis ? 'translate3d(6px, -4px, 24px) scale(0.96) rotate(1.2deg)' : 'translate3d(0px, 0px, 38px) scale(1) rotate(1.2deg)',
              opacity: isRaw ? 0.14 : 1,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#FF7D6E]">
                <AlertTriangle className="h-3 w-3" />
                UNCLEAR
              </span>
              <span className="font-mono text-[10px] text-[#A5AEC3]">U-01</span>
            </div>
            <p className="mt-2 text-xs font-medium leading-snug text-[#F5F7FF]">Multilingual launch phase for French and German.</p>
            <p className="mt-2 border-t border-white/[0.08] pt-1.5 font-mono text-[9px] text-[#FF7D6E]/90 truncate">Question: Phase 1 or Phase 2?</p>
          </div>

          <div
            className="clarity-card-c absolute bottom-10 xl:bottom-14 left-3 xl:left-8 w-[194px] xl:w-[222px] rounded-xl border border-[#8057FF]/40 bg-[#080E1D]/92 backdrop-blur-md p-3 xl:p-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.55)] transition-all duration-700 ease-out"
            style={{
              transform: isRaw ? 'translate3d(-16px, 34px, -40px) scale(0.84) rotate(4deg)' : isAnalysis ? 'translate3d(0px, 4px, 20px) scale(0.96) rotate(-0.8deg)' : 'translate3d(0px, 0px, 34px) scale(1) rotate(-0.8deg)',
              opacity: isRaw ? 0.14 : 1,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#B39BFF]">
                <HelpCircle className="h-3 w-3" />
                MISSING
              </span>
              <span className="font-mono text-[10px] text-[#A5AEC3]">M-01</span>
            </div>
            <p className="mt-2 text-xs font-medium leading-snug text-[#F5F7FF]">CMS ownership, hosting setup, and budget cap.</p>
            <p className="mt-2 border-t border-white/[0.08] pt-1.5 font-mono text-[9px] text-[#A5AEC3] truncate">Required before kickoff</p>
          </div>

          <div
            className="absolute bottom-5 xl:bottom-6 right-3 xl:right-5 w-[180px] xl:w-[208px] rounded-xl border border-[#B8F45A]/50 bg-[#111A2E]/95 backdrop-blur-xl p-3 xl:p-3.5 text-[#F5F7FF] shadow-[0_24px_55px_rgba(0,0,0,0.6),0_0_30px_-10px_rgba(184,244,90,0.35)] transition-all duration-700 ease-out"
            style={{
              transform: isBrief ? 'translate3d(0, 0, 52px) scale(1)' : 'translate3d(28px, 32px, -30px) scale(0.82)',
              opacity: isBrief ? 1 : 0,
            }}
          >
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-2">
              <span className="font-display text-[11px] font-bold tracking-tight text-[#F5F7FF]">Project Brief</span>
              <span className="font-mono text-[9px] text-[#B8F45A] font-semibold">VERIFIED</span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 w-4/5 rounded-full bg-white/15" />
              <div className="h-1.5 w-3/5 rounded-full bg-[#B8F45A]/70" />
              <div className="h-1.5 w-11/12 rounded-full bg-white/10" />
              <div className="flex items-center justify-between pt-1.5 font-mono text-[9px] text-[#A5AEC3]">
                <span>Scope</span>
                <span>Open</span>
                <span>Gaps</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
          <span className="font-mono text-[11px] font-medium text-[#B8F45A]">
            {isRaw ? 'Raw Message' : isAnalysis ? 'Classifying Requirements' : 'Structured Project Brief'}
          </span>
          <span className="font-mono text-[11px] text-[#A5AEC3]">Clarity Engine</span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-lg border border-[#34D399]/30 bg-[#080E1D]/80 p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#34D399]"><Check className="h-3 w-3 shrink-0" />CONFIRMED · C-01</div>
            <p className="mt-1 text-xs leading-relaxed text-[#F5F7FF]">Mobile-first layout optimized for booth QR traffic.</p>
          </div>
          <div className="rounded-lg border border-[#FF7D6E]/30 bg-[#080E1D]/80 p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#FF7D6E]"><AlertTriangle className="h-3 w-3 shrink-0" />UNCLEAR · U-01</div>
            <p className="mt-1 text-xs leading-relaxed text-[#F5F7FF]">Multilingual launch phase for French and German.</p>
          </div>
          <div className="rounded-lg border border-[#8057FF]/35 bg-[#080E1D]/80 p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#B39BFF]"><HelpCircle className="h-3 w-3 shrink-0" />MISSING · M-01</div>
            <p className="mt-1 text-xs leading-relaxed text-[#F5F7FF]">CMS ownership, hosting setup, and budget cap.</p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Clarity Engine transformation stage"
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111A2E]/80 p-1 w-full sm:w-auto"
        >
          {STAGES.map((item) => {
            const active = stage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStage(item.id)}
                className={`min-h-[40px] rounded-md px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] cursor-pointer ${
                  active ? 'bg-[#B8F45A] text-[#080E1D] shadow-sm' : 'text-[#A5AEC3] hover:text-[#F5F7FF]'
                }`}
              >
                {item.id === 'brief' ? (
                  <>
                    <span className="sm:hidden">Brief</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </>
                ) : (
                  item.label
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoCycleKey((k) => k + 1)}
          className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111A2E]/60 px-3 py-1.5 text-xs font-medium text-[#A5AEC3] hover:border-white/25 hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Replay Clarity Engine assembly animation"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Replay
        </button>
      </div>
    </div>
  );
}
