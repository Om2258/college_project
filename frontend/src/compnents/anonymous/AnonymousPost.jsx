import React, { useState } from 'react';
import Navbar from '../navbar/Navbar';
import { useNavigate } from 'react-router-dom';

const AnonymousPost = () => {
  const [title, setTitle] = useState('');
  const [article, setArticle] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const user = localStorage.getItem('tokenUser');
  const navigate = useNavigate();

  const parsedTags = tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !article.trim()) {
      setError('Title and post content are required.');
      return;
    }

    const postData = {
      title: title.trim(),
      article: article.trim(),
      tags: parsedTags,
    };

    try {
      const response = await fetch('http://localhost:8000/createAnonymousPosts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user}`,
        },
        body: JSON.stringify(postData),
      });

      if (response.ok) {
        const newPost = await response.json();
        console.log('Post created:', newPost);
        setTitle('');
        setArticle('');
        setTags('');
        setError('');
        navigate(`/${user}/anonymoussharing`);
      } else {
        setError('Failed to create post. Please try again.');
      }
    } catch (submitError) {
      console.error('Error:', submitError);
      setError('Something went wrong while creating your post.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="relative isolate overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.22),transparent_40%),radial-gradient(circle_at_80%_10%,rgba(16,185,129,0.18),transparent_40%),radial-gradient(circle_at_65%_75%,rgba(14,165,233,0.22),transparent_45%)]" />

        <div className="mx-auto max-w-4xl">
          <section className="rounded-3xl border border-cyan-300/20 bg-slate-900/85 p-6 shadow-[0_30px_100px_-45px_rgba(56,189,248,0.6)] backdrop-blur-md sm:p-8">
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Anonymous Voice
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Create Anonymous Post</h1>
            <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
              Share your thoughts safely. Be authentic, respectful, and mindful of privacy.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="title" className="text-sm font-medium text-slate-200">
                  Title
                </label>
                <input
                  id="title"
                  className="mt-2 block w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                  spellCheck="false"
                  placeholder="Ex: Feeling overwhelmed with studies lately"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="article" className="text-sm font-medium text-slate-200">
                  Your Post
                </label>
                <textarea
                  id="article"
                  className="mt-2 block h-44 w-full resize-none rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                  spellCheck="false"
                  placeholder="Write what is on your mind..."
                  value={article}
                  onChange={(e) => setArticle(e.target.value)}
                />
                <p className="mt-2 text-xs text-slate-400">{article.length} characters</p>
              </div>

              <div>
                <label htmlFor="tags" className="text-sm font-medium text-slate-200">
                  Tags
                </label>
                <input
                  id="tags"
                  className="mt-2 block w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                  spellCheck="false"
                  placeholder="stress, anxiety, exams"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {parsedTags.length === 0 && (
                    <span className="text-xs text-slate-400">Add comma-separated tags to help others find your post.</span>
                  )}
                  {parsedTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  className="rounded-xl border border-slate-500 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
                  onClick={() => {
                    setTitle('');
                    setArticle('');
                    setTags('');
                    setError('');
                  }}
                >
                  Clear
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  Publish Anonymously
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};

export default AnonymousPost;
