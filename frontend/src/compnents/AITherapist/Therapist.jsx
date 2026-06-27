import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Loader from 'react-js-loader';
import Navbar from '../navbar/Navbar';

const PROMPT_LIBRARY = [
  {
    title: 'Stress & Anxiety',
    prompts: [
      'I feel anxious most evenings. Can you give me a calming routine for tonight?',
      'My mind keeps overthinking small things. How can I stop this spiral?',
      'I am stressed about many tasks. Help me prioritize without panic.',
    ],
  },
  {
    title: 'Sleep',
    prompts: [
      'I cannot sleep properly and wake up tired. What can I try tonight?',
      'My thoughts race at bedtime. Give me a short wind-down plan.',
      'I wake up in the middle of the night with worry. What should I do?',
    ],
  },
  {
    title: 'Study & Work',
    prompts: [
      'I feel burned out from studies. Help me plan a lighter, realistic day.',
      'I keep procrastinating and then feel guilty. How can I break this cycle?',
      'I have exam anxiety. Give me a step-by-step plan for the next 24 hours.',
    ],
  },
  {
    title: 'Mood & Motivation',
    prompts: [
      'I feel low and unmotivated lately. What small actions can help today?',
      'I feel emotionally numb. How can I reconnect with myself?',
      'Can you help me create a gentle self-care routine for this week?',
    ],
  },
  {
    title: 'Relationships',
    prompts: [
      'I had an argument with someone close. Help me respond calmly.',
      'I feel lonely even around people. How can I cope with this feeling?',
      'I struggle to set boundaries without feeling bad. Can you guide me?',
    ],
  },
];

const TypingAnimation = ({ color }) => (
  <div className="py-2">
    <Loader type="ping-cube" bgColor={color} color={color} size={50} />
  </div>
);

const Therapist = () => {
  const { username: usernameFromRoute } = useParams();
  const username = usernameFromRoute || localStorage.getItem('tokenUser') || '';
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeModelName, setActiveModelName] = useState('');
  const [detectedEmotion, setDetectedEmotion] = useState('');
  const [groundingSource, setGroundingSource] = useState('');
  const [serviceWarning, setServiceWarning] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [historyDeletingId, setHistoryDeletingId] = useState('');
  const [clearingHistory, setClearingHistory] = useState(false);
  const chatBoxRef = useRef(null);

  const loadSearchHistory = useCallback(async () => {
    if (!username) {
      setHistoryLoading(false);
      setHistoryError('No signed-in user found for loading search history.');
      return;
    }

    setHistoryLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/therapist-history/${username}`);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Could not load search history.');
      }

      setSearchHistory(Array.isArray(data?.history) ? data.history : []);
      setHistoryError('');
    } catch (error) {
      setHistoryError(String(error?.message || 'Could not load search history.'));
    } finally {
      setHistoryLoading(false);
    }
  }, [username]);

  const sendToBackend = async (message, history) => {
    const response = await fetch('http://localhost:8000/api/therapist-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, message, history }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.error || 'Could not get response from therapist service.');
    }

    return data;
  };

  const sendMessage = async (messageText) => {
    const currentInput = String(messageText || '').trim();
    if (!currentInput || loading) return;
    const newMessage = { sender: 'user', text: currentInput };
    const historySnapshot = [...messages, newMessage];
    setMessages((prev) => [...prev, newMessage]);
    setInput('');
    setLoading(true);

    try {
      const result = await sendToBackend(currentInput, historySnapshot);
      setActiveModelName(result?.model || '');
      setDetectedEmotion(
        result?.emotion
          ? `${result.emotion}${result?.confidence ? ` (${Math.round(result.confidence * 100)}%)` : ''}`
          : ''
      );
      setGroundingSource(result?.retrievedContext?.[0]?.title || '');
      setServiceWarning(result?.warning || '');
      setMessages((prev) => [...prev, { sender: 'ai', text: result?.reply || 'I am here. Tell me more.' }]);
    } catch (error) {
      console.error('Error generating response:', error);
      setServiceWarning('');
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            String(error?.message || '').includes('Python chatbot is not running')
              ? 'Python emotion chatbot is not running. Start it with: `py -3 backend/ai_service/emotion_chatbot.py`'
              : 'Could not generate a response. Please check backend and Python chatbot service.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    await sendMessage(input);
  };

  const handleInputChange = (e) => setInput(e.target.value);

  const handleDeleteHistoryItem = async (historyId) => {
    if (!historyId) return;

    setHistoryDeletingId(historyId);
    try {
      const response = await fetch(`http://localhost:8000/api/therapist-history/${username}/${historyId}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Could not delete history item.');
      }

      setSearchHistory((prev) => prev.filter((item) => item._id !== historyId));
      setHistoryError('');
    } catch (error) {
      setHistoryError(String(error?.message || 'Could not delete history item.'));
    } finally {
      setHistoryDeletingId('');
    }
  };

  const handleClearHistory = async () => {
    if (!username || searchHistory.length === 0) return;

    setClearingHistory(true);
    try {
      const response = await fetch(`http://localhost:8000/api/therapist-history/${username}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.error || 'Could not clear history.');
      }

      setSearchHistory([]);
      setHistoryError('');
    } catch (error) {
      setHistoryError(String(error?.message || 'Could not clear history.'));
    } finally {
      setClearingHistory(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    loadSearchHistory();
  }, [loadSearchHistory]);

  useEffect(() => {
    if (!loading) {
      loadSearchHistory();
    }
  }, [loading, loadSearchHistory]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="relative isolate overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.22),transparent_40%),radial-gradient(circle_at_80%_10%,rgba(16,185,129,0.2),transparent_40%),radial-gradient(circle_at_60%_80%,rgba(14,165,233,0.2),transparent_45%)]" />

        <div className="mx-auto max-w-5xl">
          <section className="rounded-3xl border border-cyan-300/20 bg-slate-900/85 p-6 shadow-[0_28px_90px_-40px_rgba(56,189,248,0.55)] backdrop-blur-md sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                  24/7 Support
                </p>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Your AI Therapist</h1>
                <p className="mt-2 text-sm text-slate-300">
                  Talk freely. I will respond with supportive guidance and coping suggestions.
                </p>
                {activeModelName && (
                  <p className="mt-2 text-xs text-slate-400">Connected model: {activeModelName}</p>
                )}
                {detectedEmotion && (
                  <p className="mt-1 text-xs text-slate-400">Detected emotion: {detectedEmotion}</p>
                )}
                {groundingSource && (
                  <p className="mt-1 text-xs text-slate-400">Grounded on: {groundingSource}</p>
                )}
                {serviceWarning && (
                  <p className="mt-2 text-xs text-amber-300">{serviceWarning}</p>
                )}
              </div>
              <div className="rounded-2xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-2 text-xs font-semibold text-emerald-200">
                Private Conversation
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div>
                <div ref={chatBoxRef} className="h-[52vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
                  {messages.length === 0 && (
                    <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-sm text-slate-300">
                      Start by sharing how you are feeling today. Example: "I have been stressed about exams and sleep."
                    </div>
                  )}

                  <div className="space-y-4">
                    {messages.map((msg, index) => (
                      <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[75%] ${
                            msg.sender === 'user'
                              ? 'bg-cyan-400 text-slate-950'
                              : 'border border-slate-700 bg-slate-800 text-slate-100'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {loading && (
                    <div className="mt-3 flex justify-start rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2">
                      <TypingAnimation color="#67e8f9" />
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {['I feel anxious lately', 'How to handle overthinking?', 'I cannot sleep properly'].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setInput(prompt)}
                      className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-300 hover:text-cyan-200"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                  <p className="text-sm font-semibold text-slate-200">Prompt Library</p>
                  <p className="mt-1 text-xs text-slate-400">Use these starter prompts if you are not sure what to write.</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {PROMPT_LIBRARY.map((section) => (
                      <div key={section.title} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">{section.title}</p>
                        <div className="mt-2 space-y-2">
                          {section.prompts.map((prompt) => (
                            <div key={prompt} className="rounded-lg border border-slate-700 bg-slate-800/70 p-2.5">
                              <p className="text-xs leading-6 text-slate-300">{prompt}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => setInput(prompt)}
                                  className="rounded-full border border-slate-600 px-3 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-cyan-300 hover:text-cyan-200"
                                >
                                  Use Prompt
                                </button>
                                <button
                                  type="button"
                                  onClick={() => sendMessage(prompt)}
                                  disabled={loading}
                                  className="rounded-full bg-cyan-400 px-3 py-1 text-[11px] font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
                                >
                                  Use & Send
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-end gap-3">
                  <textarea
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyPress}
                    placeholder="Type your message..."
                    rows={2}
                    className="block w-full resize-none rounded-2xl border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                  />
                  <button
                    onClick={handleSend}
                    disabled={loading || !input.trim()}
                    className="rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
                  >
                    Send
                  </button>
                </div>
              </div>

              <aside className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">Search History</p>
                    <p className="mt-1 text-xs text-slate-400">Recent therapist prompts saved in backend.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    disabled={clearingHistory || searchHistory.length === 0}
                    className="rounded-full border border-rose-400/40 px-3 py-1 text-[11px] font-semibold text-rose-200 transition hover:border-rose-300 hover:text-rose-100 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
                  >
                    {clearingHistory ? 'Clearing...' : 'Clear All'}
                  </button>
                </div>

                {historyError && (
                  <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                    {historyError}
                  </p>
                )}

                <div className="mt-4 space-y-3">
                  {historyLoading ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-4 text-center text-sm text-slate-400">
                      Loading search history...
                    </div>
                  ) : searchHistory.length === 0 ? (
                    <div className="rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-4 text-sm text-slate-400">
                      No saved search history yet.
                    </div>
                  ) : (
                    searchHistory.map((item) => (
                      <div key={item._id} className="rounded-xl border border-slate-700 bg-slate-900/70 p-3">
                        <button
                          type="button"
                          onClick={() => setInput(item.query)}
                          className="w-full text-left text-sm leading-6 text-slate-200 transition hover:text-cyan-200"
                        >
                          {item.query}
                        </button>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <p className="text-[11px] text-slate-500">
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Saved'}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryItem(item._id)}
                            disabled={historyDeletingId === item._id}
                            className="rounded-full border border-slate-600 px-3 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-rose-300 hover:text-rose-200 disabled:cursor-not-allowed disabled:border-slate-700 disabled:text-slate-500"
                          >
                            {historyDeletingId === item._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </aside>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Therapist;
