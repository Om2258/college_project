import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import Navbar from '../navbar/Navbar';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MOOD_OPTIONS = [
  { emoji: '😄', label: 'Great' },
  { emoji: '😊', label: 'Good' },
  { emoji: '😐', label: 'Okay' },
  { emoji: '😔', label: 'Low' },
  { emoji: '😢', label: 'Very Low' },
];

const formatDateInput = (date) => {
  const d = new Date(date);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

const formatReadableDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
};

const isSameCalendarDay = (a, b) => {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
};

const MoodTrack = () => {
  const username = localStorage.getItem('tokenUser');
  const [selectedDate, setSelectedDate] = useState(formatDateInput(new Date()));
  const [selectedMood, setSelectedMood] = useState('');
  const [moodData, setMoodData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchMoods = async () => {
      if (!username) {
        setError('User not found. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:8000/api/moods/${username}`);
        setMoodData(Array.isArray(response.data) ? response.data : []);
      } catch (fetchError) {
        console.error('Error fetching mood data:', fetchError);
        setError('Unable to load mood history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMoods();
  }, [username]);

  useEffect(() => {
    const existing = moodData.find((entry) => isSameCalendarDay(entry.date, selectedDate));
    setSelectedMood(existing?.mood || '');
  }, [selectedDate, moodData]);

  const saveMood = async () => {
    setError('');
    setSuccess('');

    if (!selectedDate) {
      setError('Please select a date.');
      return;
    }
    if (!selectedMood) {
      setError('Please select your mood.');
      return;
    }
    if (!username) {
      setError('User not found. Please log in again.');
      return;
    }

    try {
      setSaving(true);
      const response = await axios.post(`http://localhost:8000/api/moods/${username}`, {
        date: selectedDate,
        mood: selectedMood,
      });

      const savedEntry = response.data;
      setMoodData((prev) => {
        const index = prev.findIndex((entry) => isSameCalendarDay(entry.date, savedEntry.date));
        if (index >= 0) {
          const copy = [...prev];
          copy[index] = savedEntry;
          return copy;
        }
        return [savedEntry, ...prev];
      });

      setSuccess('Mood saved successfully.');
    } catch (saveError) {
      console.error('Error saving mood:', saveError);
      setError('Could not save mood. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const chartData = useMemo(() => {
    const labels = MOOD_OPTIONS.map((option) => option.emoji);
    const counts = labels.map((emoji) => moodData.filter((entry) => entry.mood === emoji).length);
    return {
      labels,
      datasets: [
        {
          label: 'Mood Frequency',
          data: counts,
          backgroundColor: [
            'rgba(16, 185, 129, 0.75)',
            'rgba(34, 197, 94, 0.75)',
            'rgba(14, 165, 233, 0.75)',
            'rgba(251, 191, 36, 0.75)',
            'rgba(244, 63, 94, 0.75)',
          ],
          borderRadius: 8,
          borderWidth: 0,
        },
      ],
    };
  }, [moodData]);

  const recentMoods = [...moodData]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="relative isolate overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.22),transparent_40%),radial-gradient(circle_at_82%_12%,rgba(16,185,129,0.18),transparent_40%),radial-gradient(circle_at_65%_80%,rgba(14,165,233,0.2),transparent_45%)]" />

        <div className="mx-auto max-w-6xl">
          <section className="rounded-3xl border border-cyan-300/20 bg-slate-900/85 p-6 shadow-[0_28px_90px_-40px_rgba(56,189,248,0.55)] backdrop-blur-md sm:p-8">
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
              Daily Check-in
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Mood Tracker</h1>
            <p className="mt-2 text-sm text-slate-300">Track how you feel each day and identify emotional patterns over time.</p>

            <div className="mt-6 grid gap-4 md:grid-cols-[220px_1fr]">
              <div>
                <label htmlFor="moodDate" className="text-sm font-medium text-slate-200">Select Date</label>
                <input
                  id="moodDate"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSuccess('');
                    setError('');
                  }}
                  className="mt-2 block w-full rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/30"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">How are you feeling on {formatReadableDate(selectedDate)}?</p>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {MOOD_OPTIONS.map((option) => (
                    <button
                      key={option.emoji}
                      type="button"
                      onClick={() => setSelectedMood(option.emoji)}
                      className={`rounded-xl border px-3 py-3 text-center transition ${
                        selectedMood === option.emoji
                          ? 'border-cyan-300 bg-cyan-300/15 shadow-[0_0_0_1px_rgba(103,232,249,0.4)]'
                          : 'border-slate-700 bg-slate-800/70 hover:border-cyan-300/60'
                      }`}
                    >
                      <p className="text-3xl">{option.emoji}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-200">{option.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={saveMood}
                disabled={saving || loading}
                className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-300"
              >
                {saving ? 'Saving...' : 'Save Mood'}
              </button>
              {success && <p className="text-sm text-emerald-300">{success}</p>}
              {error && <p className="text-sm text-rose-300">{error}</p>}
            </div>
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">Mood Frequency</h2>
                <span className="text-xs text-slate-400">{moodData.length} entries</span>
              </div>
              <div className="h-80">
                {loading ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">Loading chart...</div>
                ) : (
                  <Bar
                    data={chartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                      },
                      scales: {
                        x: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148,163,184,0.15)' } },
                        y: {
                          ticks: { color: '#cbd5e1', precision: 0 },
                          grid: { color: 'rgba(148,163,184,0.12)' },
                          beginAtZero: true,
                        },
                      },
                    }}
                  />
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-700 bg-slate-900/80 p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-white">Recent Entries</h2>
              <div className="mt-4 space-y-3">
                {loading && <p className="text-sm text-slate-400">Loading entries...</p>}
                {!loading && recentMoods.length === 0 && (
                  <p className="text-sm text-slate-400">No mood entries yet. Add your first check-in above.</p>
                )}
                {!loading &&
                  recentMoods.map((entry) => (
                    <div key={entry._id || `${entry.date}-${entry.mood}`} className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2.5">
                      <p className="text-sm text-slate-200">{formatReadableDate(entry.date)}</p>
                      <span className="text-2xl" aria-label={`Mood ${entry.mood}`}>{entry.mood}</span>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default MoodTrack;

