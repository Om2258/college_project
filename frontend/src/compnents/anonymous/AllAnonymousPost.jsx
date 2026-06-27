import React, { useEffect, useState } from 'react';
import Navbar from '../navbar/Navbar';
import axios from 'axios';

const AllAnonymousPost = () => {
  const [anonymousPosts, setAnonymousPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnonymousPosts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:8000/anonymousPosts');
        setAnonymousPosts(response.data || []);
      } catch (fetchError) {
        console.error('Error fetching anonymous posts:', fetchError);
        setError('Unable to load posts right now. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnonymousPosts();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="relative isolate overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_18%,rgba(56,189,248,0.2),transparent_40%),radial-gradient(circle_at_85%_10%,rgba(16,185,129,0.16),transparent_40%),radial-gradient(circle_at_65%_75%,rgba(14,165,233,0.2),transparent_45%)]" />

        <div className="mx-auto max-w-7xl">
          <section className="rounded-3xl border border-cyan-300/20 bg-slate-900/80 p-6 shadow-[0_28px_90px_-40px_rgba(56,189,248,0.55)] backdrop-blur-md sm:p-8">
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Community Feed
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">All Anonymous Posts</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
              Read real stories shared anonymously by people navigating similar emotions, stress, and life situations.
            </p>
          </section>

          {loading && (
            <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900/70 p-6 text-sm text-slate-300">
              Loading posts...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-6 text-sm text-rose-200">
              {error}
            </div>
          )}

          {!loading && !error && anonymousPosts.length === 0 && (
            <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900/70 p-8 text-center">
              <p className="text-base font-semibold text-slate-100">No posts yet</p>
              <p className="mt-2 text-sm text-slate-400">Be the first to share something with the community.</p>
            </div>
          )}

          {!loading && !error && anonymousPosts.length > 0 && (
            <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {anonymousPosts.map((post) => (
                <article
                  key={post._id}
                  className="group flex h-full flex-col rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 to-slate-800 p-5 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-cyan-300/50"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                      Anonymous
                    </span>
                    {post.featured && (
                      <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-semibold text-amber-200">
                        Featured
                      </span>
                    )}
                  </div>

                  <h2 className="line-clamp-2 text-xl font-semibold text-white">{post.title}</h2>
                  <p className="mt-3 line-clamp-6 text-sm leading-7 text-slate-300">{post.article}</p>

                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Tags</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(post.tags || []).length > 0 ? (
                        post.tags.map((tag, index) => (
                          <span
                            key={`${post._id}-${index}`}
                            className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200"
                          >
                            #{tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">No tags</span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default AllAnonymousPost;
