import mongoose from 'mongoose';
import User from '../models/userModel.js';
import { buildFallbackReply } from './emotion-fallback.js';

const PYTHON_CHATBOT_URL = process.env.PYTHON_CHATBOT_URL || 'http://127.0.0.1:5055';

const SEARCH_HISTORY_LIMIT = 20;

const findUserByUsername = async (username) => {
  if (!username || !String(username).trim()) {
    return null;
  }

  return User.findOne({ username: String(username).trim() });
};

const saveSearchHistory = async (username, message) => {
  const trimmedMessage = String(message || '').trim();
  if (!trimmedMessage) return;

  const user = await findUserByUsername(username);
  if (!user) return;

  user.therapistSearchHistory = [
    {
      query: trimmedMessage,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    ...user.therapistSearchHistory.filter((entry) => entry?.query !== trimmedMessage),
  ].slice(0, SEARCH_HISTORY_LIMIT);

  await user.save();
};

export const therapistChat = async (req, res) => {
  try {
    const { username, message, history } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    await saveSearchHistory(username, message);

    const response = await fetch(`${PYTHON_CHATBOT_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: String(message).trim(),
        history: Array.isArray(history) ? history.slice(-12) : [],
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(502).json({
        error: data?.error || 'Python chatbot request failed.',
        details: data?.details,
      });
    }

    return res.status(200).json({
      reply: data?.reply || 'I am here to listen. Could you share a bit more?',
      emotion: data?.emotion || 'neutral',
      confidence: data?.confidence,
      scores: data?.scores,
      retrievedContext: data?.retrievedContext || [],
      model: data?.model || 'python-emotion-chatbot',
      warning: data?.warning || '',
    });
  } catch (error) {
    const fallback = buildFallbackReply(req.body?.message || '');
    return res.status(200).json({
      ...fallback,
      details: String(error?.message || error),
    });
  }
};

export const getTherapistSearchHistory = async (req, res) => {
  try {
    const user = await findUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const history = [...(user.therapistSearchHistory || [])]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((entry) => ({
        _id: entry._id,
        query: entry.query,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      }));

    return res.status(200).json({ history });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to load therapist search history.' });
  }
};

export const deleteTherapistSearchHistoryItem = async (req, res) => {
  try {
    const { username, historyId } = req.params;
    const user = await findUserByUsername(username);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (!mongoose.Types.ObjectId.isValid(historyId)) {
      return res.status(400).json({ error: 'Invalid history id.' });
    }

    const originalCount = user.therapistSearchHistory.length;
    user.therapistSearchHistory = user.therapistSearchHistory.filter(
      (entry) => String(entry._id) !== historyId
    );

    if (user.therapistSearchHistory.length === originalCount) {
      return res.status(404).json({ error: 'History item not found.' });
    }

    await user.save();
    return res.status(200).json({ message: 'History item deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to delete history item.' });
  }
};

export const clearTherapistSearchHistory = async (req, res) => {
  try {
    const user = await findUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.therapistSearchHistory = [];
    await user.save();

    return res.status(200).json({ message: 'Therapist search history cleared successfully.' });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to clear therapist search history.' });
  }
};
