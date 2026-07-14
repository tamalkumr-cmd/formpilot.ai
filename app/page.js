'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-400 flex flex-col justify-between antialiased selection:bg-zinc-800">
      
      {/* HEADER NAVBAR */}
      <header className="max-w-6xl w-full mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center font-bold text-zinc-950 text-xs">
            FP
          </div>
          <span className="text-sm font-semibold text-zinc-100 tracking-tight">FormPilot.ai</span>
        </div>
        <Link 
          href="/auth" 
          className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 px-4 py-2 rounded-xl font-medium hover:bg-zinc-800 hover:text-white transition-all"
        >
          Sign In
        </Link>
      </header>

      {/* HERO SECTION */}
      <section className="max-w-4xl mx-auto px-6 py-20 md:py-32 text-center space-y-8 flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-medium tracking-wide">
          ✨ Next-Gen AI Synthesis Engine
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-100 max-w-2xl leading-[1.15]">
          Stop building forms. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-zinc-400 to-zinc-600">
            Just describe them.
          </span>
        </h1>
        
        <p className="text-base md:text-lg text-zinc-500 max-w-xl mx-auto leading-relaxed">
          FormPilot.ai harnesses deep reasoning models to synthesize complete relational database structures, custom collection views, and live analytics streams directly from raw English prompts.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center w-full sm:w-auto">
          <Link 
            href="/auth?register=true" 
            className="h-12 px-6 rounded-xl bg-zinc-100 text-zinc-950 text-sm font-medium flex items-center justify-center hover:bg-zinc-200 transition-all shadow-sm active:scale-[0.99]"
          >
            Deploy Your Workspace
          </Link>
          <Link 
            href="/auth" 
            className="h-12 px-6 rounded-xl bg-zinc-900/50 border border-zinc-800 text-zinc-300 text-sm font-medium flex items-center justify-center hover:bg-zinc-800 hover:text-white transition-all"
          >
            Access Operator Console
          </Link>
        </div>

        {/* COMPILER FEATURE MATRIX HIGHLIGHTS */}
        <div className="pt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-3xl w-full">
          <div className="p-5 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-2">
            <div className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">01 // Instant Synthesis</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Input unstructured logic prompts. The AI automatically compiles fully typed dynamic structural fields instantly.</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-2">
            <div className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">02 // Isolated Repositories</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Multi-user account partitioning isolates workspace logs under secure cryptographic user environments.</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-900 bg-zinc-950/40 space-y-2">
            <div className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">03 // Deep Telemetry</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Generate unified telemetry bar layouts, distribution indices, and download structured reports straight to Excel spreadsheets.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="max-w-6xl w-full mx-auto px-6 h-16 flex items-center justify-between border-t border-zinc-900 text-xs text-zinc-600 font-mono">
        <span>© 2026 FormPilot.ai</span>
        <span>Status: Production Active</span>
      </footer>
    </main>
  );
}