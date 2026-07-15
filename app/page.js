'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-zinc-600 flex flex-col justify-between antialiased selection:bg-zinc-100">
      
      {/* HEADER NAVBAR */}
      <header className="max-w-6xl w-full mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-zinc-950 flex items-center justify-center font-bold text-white text-xs">
            FP
          </div>
          <span className="text-sm font-semibold text-zinc-950 tracking-tight">FormPilot.ai</span>
        </div>
        <Link 
          href="/auth" 
          className="text-xs bg-white border border-zinc-200 text-zinc-700 px-4 py-2 rounded-xl font-medium hover:bg-zinc-50 hover:text-zinc-950 transition-all"
        >
          Sign In
        </Link>
      </header>

      {/* HERO SECTION */}
      <section className="max-w-4xl mx-auto px-6 py-20 md:py-32 text-center space-y-8 flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 font-medium tracking-wide">
          ✨ Build forms 10x faster
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-950 max-w-2xl leading-[1.15]">
          Stop building forms. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-950 via-zinc-700 to-zinc-500">
            Just describe them.
          </span>
        </h1>
        
        <p className="text-base md:text-lg text-zinc-500 max-w-xl mx-auto leading-relaxed">
          Type out what you need in plain English. FormPilot instantly builds your form, sets up a secure database to catch responses, and tracks analytics automatically.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center w-full sm:w-auto">
          <Link 
            href="/auth?register=true" 
            className="h-12 px-6 rounded-xl bg-zinc-950 text-white text-sm font-medium flex items-center justify-center hover:bg-zinc-800 transition-all shadow-sm active:scale-[0.99]"
          >
            Create Free Account
          </Link>
          <Link 
            href="/auth" 
            className="h-12 px-6 rounded-xl bg-white border border-zinc-200 text-zinc-700 text-sm font-medium flex items-center justify-center hover:bg-zinc-50 hover:text-zinc-950 transition-all"
          >
            Sign In to Dashboard
          </Link>
        </div>

        {/* FEATURE MATRIX */}
        <div className="pt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-3xl w-full">
          <div className="p-5 rounded-2xl border border-zinc-100 bg-zinc-50/50 space-y-2">
            <div className="text-xs font-semibold text-zinc-900 uppercase tracking-wider">01 // AI Generation</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Tell the AI what fields, options, or logic you want. It generates the exact form you need in less than 5 seconds.</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-100 bg-zinc-50/50 space-y-2">
            <div className="text-xs font-semibold text-zinc-900 uppercase tracking-wider">02 // Secure Sharing</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Every form gets a clean, fast link to send to users. All response data is stored securely and privately in your workspace.</p>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-100 bg-zinc-50/50 space-y-2">
            <div className="text-xs font-semibold text-zinc-900 uppercase tracking-wider">03 // Simple Analytics</div>
            <p className="text-xs text-zinc-500 leading-relaxed">Watch submissions come in live. Read beautiful automated summaries or export your data straight to Excel.</p>
          </div>
        </div>
      </section>

     {/* FOOTER */}
      <footer className="max-w-6xl w-full mx-auto px-6 py-6 md:h-16 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-zinc-100 text-xs text-zinc-400 font-mono">
        <span>© 2026 FormPilot.ai</span>
        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-center">
          <span>Made by Tamal Kumbhakar</span>
          <span className="text-zinc-200 hidden md:inline">|</span>
          <a 
            href="https://github.com/tamalkumr-cmd" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-zinc-600 hover:text-zinc-950 transition-colors underline underline-offset-4"
          >
            GitHub
          </a>
          <span className="text-zinc-200 hidden md:inline">|</span>
          <a 
            href="https://know-tamal.vercel.app" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-zinc-600 hover:text-zinc-950 transition-colors underline underline-offset-4"
          >
            Portfolio
          </a>
        </div>
      </footer>
    </main>
  );
}