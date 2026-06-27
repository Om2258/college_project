import React from 'react';
import { ArrowPathIcon, CloudArrowUpIcon, FingerPrintIcon, LockClosedIcon } from '@heroicons/react/24/outline';

const features = [
  {
    name: 'Mental Health Assessment',
    description:
      'Check your mental wellbeing with a quick and confidential assessment.',
    icon: CloudArrowUpIcon,
  },
  {
    name: 'Write Personal Journals',
    description:
      'Track your mood and thoughts in a secure, private journal for self-reflection.',
    icon: LockClosedIcon,
  },
  
  {
    name: '1:1 Chat with AI Therapist',
    description:
      'Get 24/7 support from an AI therapist to manage your mental health.',
    icon: ArrowPathIcon,
  },
  {
    name: 'Anonymous Chatting',
    description:
      'Connect with a supportive community anonymously and share your experiences.',
    icon: FingerPrintIcon,
  },
]

const Home3 = () => {
    return (
        <section className="px-4 pb-20 pt-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-slate-900 via-sky-950 to-emerald-950 p-8 shadow-[0_30px_80px_-20px_rgba(16,185,129,0.35)] sm:p-12">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">Core Features</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Everything you need for daily mental health support
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-200 sm:text-lg">
                One place to assess wellbeing, reflect privately, and get safe support from both AI and community.
              </p>
            </div>
            <div className="mx-auto mt-12 max-w-5xl">
              <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {features.map((feature) => (
                  <div
                    key={feature.name}
                    className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-cyan-200/50 hover:bg-white/10"
                  >
                    <dt className="flex items-center gap-3 text-base font-semibold text-white">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-300/20 text-cyan-200">
                        <feature.icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      {feature.name}
                    </dt>
                    <dd className="mt-3 text-sm leading-7 text-slate-200">{feature.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )
}

export default Home3;
