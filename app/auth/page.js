'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/app/supabaseClient';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRegisterState = searchParams.get('register') === 'true';

  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(initialRegisterState);
  const [regSuccess, setRegSuccess] = useState(false);
  
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    async function fetchConsoleHistory() {
      const { data } = await supabase
        .from('forms')
        .select('id, title, created_at')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      if (data) setHistory(data);
    }
    fetchConsoleHistory();
  }, [session, generatedLink]);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (isRegistering) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        alert(error.message);
      } else {
        setRegSuccess(true);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
    }
  };

  const handleCompile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setGeneratedLink('');

    try {
      const res = await fetch('/api/forms/generate', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (res.ok && data.formId) {
        setGeneratedLink(`${window.location.origin}/forms/${data.formId}`);
        setPrompt('');
      } else {
        alert(data.error || 'Could not generate form.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <main className="min-h-screen bg-white text-zinc-600 flex items-center justify-center p-4 antialiased selection:bg-zinc-100">
        <div className="w-full max-w-md border border-zinc-200 bg-white rounded-2xl shadow-sm p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 font-medium">
              FormPilot.ai
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-950">
              {regSuccess ? 'Check your email' : isRegistering ? 'Create your account' : 'Welcome back'}
            </h2>
          </div>

          {regSuccess ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600 leading-relaxed text-center">
                We sent a verification link to <span className="text-zinc-950 font-medium">{email}</span>. Click the link in your inbox to activate your account.
              </div>
              <div className="grid grid-cols-2 gap-3">
                <a href="https://mail.google.com" target="_blank" rel="noopener noreferrer" className="h-10 rounded-xl border border-zinc-200 bg-white text-zinc-700 text-xs font-medium flex items-center justify-center hover:bg-zinc-50 hover:text-zinc-950 transition-all">Open Gmail</a>
                <a href="https://outlook.live.com" target="_blank" rel="noopener noreferrer" className="h-10 rounded-xl border border-zinc-200 bg-white text-zinc-700 text-xs font-medium flex items-center justify-center hover:bg-zinc-50 hover:text-zinc-950 transition-all">Open Outlook</a>
              </div>
              <button onClick={() => { setRegSuccess(false); setIsRegistering(false); setEmail(''); setPassword(''); }} className="w-full text-xs text-zinc-400 hover:text-zinc-600 text-center block transition-colors">
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700">Email Address</label>
                <input type="email" placeholder="you@example.com" className="w-full h-11 bg-white border border-zinc-200 rounded-xl text-sm px-3.5 text-zinc-950 focus:outline-none focus:border-zinc-400 transition-all placeholder:text-zinc-400" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-700">Password</label>
                <input type="password" placeholder="••••••••" className="w-full h-11 bg-white border border-zinc-200 rounded-xl text-sm px-3.5 text-zinc-950 focus:outline-none focus:border-zinc-400 transition-all placeholder:text-zinc-400" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="w-full h-11 bg-zinc-950 rounded-xl text-white text-sm font-medium hover:bg-zinc-800 transition-all shadow-sm">
                {isRegistering ? 'Register' : 'Sign In'}
              </button>
              <div className="text-center pt-2">
                <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors">
                  {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-zinc-600 p-4 md:p-8 antialiased selection:bg-zinc-100">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="border border-zinc-200 bg-white rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-0.5">
            <h1 className="text-lg font-semibold text-zinc-950 tracking-tight">FormPilot.ai</h1>
            <p className="text-xs text-zinc-400">{session.user.email}</p>
          </div>
          <button onClick={() => supabase.auth.signOut()} className="h-9 px-4 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-medium transition-all">
            Sign Out
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="border border-zinc-200 bg-white rounded-2xl p-6 space-y-4 lg:col-span-1 h-fit">
            <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
              <div className="h-10 w-10 rounded-xl bg-zinc-950 flex items-center justify-center font-bold text-white text-sm">{session.user.email.slice(0, 2).toUpperCase()}</div>
              <div className="truncate">
                <h2 className="text-sm font-medium text-zinc-950 truncate">{session.user.email.split('@')[0]}</h2>
                <span className="text-[11px] text-zinc-400">Account Owner</span>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 text-zinc-400"><span>Status</span><span className="text-zinc-950 font-medium">Online</span></div>
              <div className="flex justify-between py-1 text-zinc-400"><span>Plan</span><span className="text-zinc-950 font-medium">Free Tier</span></div>
            </div>
          </section>

          <section className="lg:col-span-2 space-y-6">
            <div className="border border-zinc-200 bg-white rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="text-xs font-semibold text-zinc-400 tracking-wider uppercase">Create a New Form</div>
              <form onSubmit={handleCompile} className="space-y-4">
                <textarea className="w-full h-28 bg-white border border-zinc-200 rounded-xl text-zinc-950 p-4 text-sm focus:outline-none focus:border-zinc-400 transition-all placeholder:text-zinc-400 resize-none" placeholder="Describe the form you want to make..." value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={loading} required />
                <button type="submit" disabled={loading} className="w-full h-11 bg-zinc-950 text-white text-sm font-medium rounded-xl hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400 transition-all">
                  {loading ? 'Creating your form...' : 'Generate Form'}
                </button>
              </form>

              {generatedLink && (
                <div className="mt-4 p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
                  <div className="text-xs text-zinc-950 font-medium">Your Form is Ready!</div>
                  <div className="text-xs break-all bg-white p-3 rounded-lg border border-zinc-200 text-zinc-800 select-all font-mono">{generatedLink}</div>
                  <div className="flex gap-2">
                    <a href={generatedLink} target="_blank" rel="noopener noreferrer" className="text-xs bg-zinc-950 text-white px-4 py-2 rounded-lg font-medium hover:bg-zinc-800">Open Form</a>
                    <a href={`${generatedLink}/analytics`} className="text-xs bg-white border border-zinc-200 text-zinc-700 px-4 py-2 rounded-lg font-medium hover:bg-zinc-50">View Analytics</a>
                  </div>
                </div>
              )}
            </div>

            <div className="border border-zinc-200 bg-white rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="text-xs font-semibold text-zinc-400 tracking-wider uppercase">Your Forms</div>
              {history.length === 0 ? (
                <div className="text-xs text-zinc-400 py-2 italic text-center">You haven't built any forms yet.</div>
              ) : (
                <div className="divide-y divide-zinc-100 max-h-64 overflow-y-auto pr-1">
                  {history.map((item) => (
                    <div key={item.id} className="py-3 flex justify-between items-center text-sm group first:pt-0 last:pb-0">
                      <div className="space-y-0.5 truncate pr-4">
                        <span className="text-zinc-800 group-hover:text-zinc-950 block font-medium truncate">{item.title}</span>
                        <span className="text-xs text-zinc-400 block font-mono">{item.id.slice(0, 8)}</span>
                      </div>
                      <a href={`/forms/${item.id}/analytics`} className="text-xs font-medium text-zinc-600 border border-zinc-200 bg-white px-3 py-1.5 rounded-lg hover:text-zinc-950 hover:bg-zinc-50 transition-all flex-shrink-0">View Dashboard →</a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white text-zinc-400 flex items-center justify-center text-xs font-mono">
        Loading...
      </div>
    }>
      <AuthContent />
    </Suspense>
  );
}