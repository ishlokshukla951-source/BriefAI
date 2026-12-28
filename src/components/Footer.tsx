export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#060B17] py-12 text-[#F5F7FF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <a href="#home" className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A]">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#B8F45A]/35 bg-[#111A2E] shadow-[0_0_20px_-6px_rgba(184,244,90,0.4)]">
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M5 7H19" stroke="#34D399" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M5 12H15" stroke="#8057FF" strokeWidth="2.1" strokeLinecap="round" />
                  <path d="M5 17H11" stroke="#477BFF" strokeWidth="2.1" strokeLinecap="round" />
                  <rect x="16.5" y="15" width="3.5" height="3.5" rx="1" fill="#B8F45A" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#F5F7FF]">
                BriefReady
              </span>
            </a>
            <p className="mt-2.5 text-xs font-medium text-[#A5AEC3]">
              Clarity Before Complexity.
            </p>
            <p className="mt-1 text-xs text-[#7A86A0]">
              &ldquo;Better projects begin with better understanding.&rdquo;
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-[#A5AEC3]"
          >
            <a href="#home" className="inline-flex min-h-[40px] items-center hover:text-[#B8F45A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded transition-colors">
              Home
            </a>
            <a href="#workspace" className="inline-flex min-h-[40px] items-center hover:text-[#B8F45A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded transition-colors">
              Workspace
            </a>
            <a href="#how-it-works" className="inline-flex min-h-[40px] items-center hover:text-[#B8F45A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded transition-colors">
              How It Works
            </a>
            <a href="#features" className="inline-flex min-h-[40px] items-center hover:text-[#B8F45A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] rounded transition-colors">
              Features
            </a>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.07] pt-5 text-[11px] leading-relaxed text-[#7A86A0] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Stateless MVP — No accounts, no database, no permanent project-history storage.
          </p>
          <p>
            Messages are sent to the configured Gemini service for analysis. Review outputs before sharing.
          </p>
        </div>
      </div>
    </footer>
  );
}
