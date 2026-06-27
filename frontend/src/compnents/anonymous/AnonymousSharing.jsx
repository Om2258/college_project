import React from 'react';
import Navbar from '../navbar/Navbar';

const AnonymousSharing = () => {
  const user = localStorage.getItem('tokenUser');
  const links = [
    {
      name: 'Create Anonymous Post',
      description: 'Share thoughts, stories, or questions without revealing your identity.',
      href: `/${user}/createanonymouspost`,
      cta: 'Start Writing',
    },
    {
      name: 'Read Community Posts',
      description: 'Explore real experiences from others and offer support through empathy.',
      href: `/${user}/allanonymousposts`,
      cta: 'View Posts',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div>
        <Navbar />
      </div>

      <main className="relative isolate overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.22),transparent_40%),radial-gradient(circle_at_85%_10%,rgba(16,185,129,0.2),transparent_40%),radial-gradient(circle_at_60%_75%,rgba(14,165,233,0.2),transparent_45%)]" />

        <div className="mx-auto max-w-6xl">
          <section className="rounded-3xl border border-cyan-300/20 bg-slate-900/80 p-7 shadow-[0_28px_90px_-40px_rgba(56,189,248,0.55)] backdrop-blur-md sm:p-10">
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Safe Space
            </p>
            <h1 className="mt-5 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Anonymous Sharing Portal
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
              Express yourself openly in a judgment-free community. Share your experiences, ask for advice,
              and connect with people who understand your journey while your identity stays private.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-sm font-semibold text-cyan-300">100% Anonymous</p>
                <p className="mt-2 text-sm text-slate-300">No personal identity shown in posts.</p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-sm font-semibold text-emerald-300">Supportive Community</p>
                <p className="mt-2 text-sm text-slate-300">Share and read stories with empathy and respect.</p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-sm font-semibold text-sky-300">Always Available</p>
                <p className="mt-2 text-sm text-slate-300">Post whenever you need to vent or reflect.</p>
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-5 md:grid-cols-2">
            {links.map((link) => (
              <article
                key={link.name}
                className="group rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-cyan-300/50"
              >
                <h2 className="text-xl font-semibold text-white">{link.name}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">{link.description}</p>
                <a
                  href={link.href}
                  className="mt-6 inline-flex items-center rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  {link.cta}
                  <span className="ml-2" aria-hidden="true">
                    
                  </span>
                </a>
              </article>
            ))}
          </section>

          <section className="mt-8 rounded-3xl border border-slate-700 bg-slate-900/60 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white">Community Guidelines</h3>
            <ul className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              <li className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">Be respectful and avoid harmful language.</li>
              <li className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">Protect privacy: do not share personal identifiers.</li>
              <li className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">Offer support, not judgment.</li>
              <li className="rounded-xl border border-slate-700 bg-slate-800/70 p-3">If urgent help is needed, contact local emergency services.</li>
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
};

export default AnonymousSharing;
