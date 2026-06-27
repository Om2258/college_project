import User from "../models/userModel.js";
import Mood from "../models/moodSchema.js";

export const getMoods = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const moods = await Mood.find({ user: user._id }).sort({ date: -1 });
    res.json(moods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createMood = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { date, mood } = req.body || {};
    if (!date || !mood) {
      return res.status(400).json({ message: 'date and mood are required' });
    }

    const day = new Date(date);
    if (Number.isNaN(day.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    // Upsert mood for a calendar day so a user has one entry per day.
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const savedMood = await Mood.findOneAndUpdate(
      { user: user._id, date: { $gte: dayStart, $lte: dayEnd } },
      { user: user._id, date: dayStart, mood },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json(savedMood);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
