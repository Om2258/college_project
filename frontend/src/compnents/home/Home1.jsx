import React from 'react'

const Home1 = () => {
  return (
    <section className="relative overflow-hidden px-6 py-20 lg:px-8">
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.25),transparent_45%),radial-gradient(circle_at_85%_15%,rgba(52,211,153,0.2),transparent_40%),radial-gradient(circle_at_60%_80%,rgba(14,165,233,0.18),transparent_45%)]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/80 p-8 shadow-[0_20px_80px_-30px_rgba(56,189,248,0.45)] backdrop-blur xl:p-12">
          <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
            Mindfulness Platform
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Better mental wellbeing, with privacy and support built in.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
            Take a quick mental health assessment, write personal journals, chat 24/7 with an AI therapist,
            and connect anonymously with people who understand what you are going through.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/signup"
              className="rounded-xl bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300"
            >
              Start Free
            </a>
            <a
              href="/login"
              className="rounded-xl border border-slate-600 bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
            >
              Login
            </a>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
            <p className="text-sm font-semibold text-cyan-300">Confidential</p>
            <p className="mt-2 text-sm text-slate-300">Private journaling and secure account access.</p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
            <p className="text-sm font-semibold text-cyan-300">24/7 Support</p>
            <p className="mt-2 text-sm text-slate-300">AI therapist available anytime you need guidance.</p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
            <p className="text-sm font-semibold text-cyan-300">Progress Tracking</p>
            <p className="mt-2 text-sm text-slate-300">Assessments and mood logs help you spot patterns.</p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-900/80 p-5">
            <p className="text-sm font-semibold text-cyan-300">Anonymous Community</p>
            <p className="mt-2 text-sm text-slate-300">Share experiences safely without revealing identity.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Home1;
