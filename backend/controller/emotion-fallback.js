import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KNOWLEDGE_BASE_PATH = path.join(__dirname, '..', 'ai_service', 'knowledge_base.json');

const loadKnowledgeBase = () => {
  try {
    const raw = fs.readFileSync(KNOWLEDGE_BASE_PATH, 'utf-8');
    const records = JSON.parse(raw);
    return Array.isArray(records) ? records : [];
  } catch (error) {
    return [];
  }
};

const KNOWLEDGE_BASE = loadKnowledgeBase();

const EMOTION_KEYWORDS = {
  anxiety: {
    anxious: 4,
    anxiety: 4,
    panic: 5,
    panicking: 5,
    worried: 3,
    worry: 3,
    overthinking: 4,
    nervous: 3,
    scared: 3,
    fear: 3,
    restless: 2,
    uneasy: 2,
    tense: 2,
    exam: 2,
    presentation: 2,
  },
  sadness: {
    sad: 4,
    depressed: 5,
    depression: 5,
    hopeless: 5,
    lonely: 4,
    alone: 3,
    cry: 3,
    crying: 4,
    empty: 3,
    numb: 3,
    worthless: 5,
    low: 3,
    unmotivated: 3,
  },
  anger: {
    angry: 4,
    anger: 4,
    furious: 5,
    irritated: 3,
    annoyed: 3,
    frustrated: 4,
    hate: 3,
    mad: 3,
    resent: 3,
    argument: 2,
  },
  stress: {
    stress: 4,
    stressed: 4,
    overwhelmed: 5,
    pressure: 3,
    deadline: 3,
    busy: 2,
    burnout: 5,
    burned: 4,
    tired: 2,
    exhausted: 4,
    tasks: 2,
    workload: 3,
  },
  sleep: {
    sleep: 4,
    insomnia: 5,
    night: 2,
    bed: 2,
    tired: 2,
    awake: 3,
    dream: 2,
    nightmare: 4,
    rest: 2,
  },
  joy: {
    happy: 4,
    good: 2,
    great: 3,
    excited: 3,
    proud: 3,
    better: 2,
    calm: 2,
    relieved: 3,
    grateful: 3,
  },
};

const CRISIS_PATTERNS = [
  /\bkill myself\b/i,
  /\bend my life\b/i,
  /\bsuicide\b/i,
  /\bsuicidal\b/i,
  /\bself harm\b/i,
  /\bself-harm\b/i,
  /\bhurt myself\b/i,
  /\bwant to die\b/i,
  /\bcan't go on\b/i,
  /\bcannot go on\b/i,
];

const STOPWORDS = new Set([
  'i',
  'me',
  'my',
  'am',
  'is',
  'are',
  'the',
  'a',
  'an',
  'and',
  'or',
  'to',
  'of',
  'in',
  'on',
  'for',
  'with',
  'this',
  'that',
  'it',
  'so',
  'very',
  'really',
  'feel',
  'feeling',
]);

const tokenize = (text) => String(text || '').toLowerCase().match(/[a-zA-Z']+/g) || [];

const keywordOverlapScore = (queryTokens, text) => {
  const textTokens = new Set(tokenize(text));
  if (!queryTokens.length || textTokens.size === 0) return 0;

  const matches = queryTokens.filter((token) => textTokens.has(token)).length;
  return matches / Math.max(new Set(queryTokens).size, 1);
};

const extractFocusTerms = (message) => {
  const seen = new Set();
  return tokenize(message)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token))
    .filter((token) => {
      if (seen.has(token)) return false;
      seen.add(token);
      return true;
    })
    .slice(0, 4);
};

const scoreEmotions = (message) => {
  const tokens = tokenize(message);
  const joined = tokens.join(' ');
  const scores = Object.fromEntries(Object.keys(EMOTION_KEYWORDS).map((emotion) => [emotion, 0]));

  Object.entries(EMOTION_KEYWORDS).forEach(([emotion, keywords]) => {
    Object.entries(keywords).forEach(([keyword, weight]) => {
      if (keyword.includes(' ')) {
        if (joined.includes(keyword)) scores[emotion] += weight;
        return;
      }

      scores[emotion] += tokens.filter((token) => token === keyword).length * weight;
    });
  });

  if (tokens.some((token) => ['not', 'never', 'no'].includes(token)) && scores.joy > 0) {
    scores.sadness += 2;
  }

  const bestEmotion = Object.keys(scores).reduce((best, emotion) =>
    scores[emotion] > scores[best] ? emotion : best
  );
  const total = Object.values(scores).reduce((sum, score) => sum + Math.max(score, 0), 0);

  if (scores[bestEmotion] === 0) {
    return { emotion: 'neutral', confidence: 0.45, scores };
  }

  return {
    emotion: bestEmotion,
    confidence: Math.round(Math.min(0.95, 0.5 + (scores[bestEmotion] / Math.max(total, 1)) * 0.45) * 100) / 100,
    scores,
  };
};

const retrieveContext = (message, emotion, limit = 3) => {
  const queryTokens = tokenize(message).filter((token) => token.length > 2 && !STOPWORDS.has(token));

  return KNOWLEDGE_BASE.map((item) => {
    const itemText = [
      item.title || '',
      item.content || '',
      ...(item.keywords || []),
      ...(item.emotions || []),
    ].join(' ');
    let score = keywordOverlapScore(queryTokens, itemText);

    if ((item.emotions || []).includes(emotion)) score += 0.35;
    (item.keywords || []).forEach((keyword) => {
      if (String(message || '').toLowerCase().includes(String(keyword).toLowerCase())) score += 0.2;
    });

    return {
      id: item.id,
      title: item.title,
      content: item.content,
      score: Math.round(score * 1000) / 1000,
    };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

const responseForEmotion = (emotion, message, confidence, contextItems = []) => {
  const focusTerms = extractFocusTerms(message);
  const focus = focusTerms.length ? focusTerms.join(', ') : 'what you are carrying right now';

  const responses = {
    anxiety: `It sounds like anxiety may be showing up around ${focus}. First, slow the moment down: breathe in for 4 counts, hold for 2, and breathe out for 6. Then write the worry in one sentence and ask: what is one tiny action I can take in the next 10 minutes?`,
    sadness: `I hear heaviness in what you shared, especially around ${focus}. You do not have to solve everything at once. Try one caring action: drink water, sit near light, message one safe person, or write three lines about what hurt and what you need.`,
    anger: `It makes sense that your system feels activated around ${focus}. Before replying or deciding, give the anger somewhere safe to go: step away, unclench your jaw and hands, and write the sentence: 'What I actually need is...'.`,
    stress: `This sounds stressful and overloaded, especially with ${focus}. Let us make it smaller: list everything, circle only the top 2 urgent items, and choose a 20-minute first step. After that, take a 5-minute reset instead of pushing nonstop.`,
    sleep: 'Sleep difficulty can make emotions feel much louder. For tonight, keep it simple: dim lights, keep the phone away for 20 minutes, write tomorrow\'s worries on paper, and do a slow body scan from forehead to feet.',
    joy: 'I am glad there is some positive energy here. Notice what helped create it, even if it was small, and try to repeat one part of that today. Good moments count too; they are useful data about what supports you.',
    neutral: `I am here with you. From your message, I would start by naming the feeling and the situation: ${focus}. Tell me what feels hardest right now, and we can break it into a smaller next step together.`,
  };

  const contextLine = contextItems.length
    ? `\n\nA helpful technique for this is ${contextItems[0].title}: ${contextItems[0].content}`
    : '';

  return `${responses[emotion] || responses.neutral}\n\nDetected emotion: ${emotion} (${Math.round(
    confidence * 100
  )}% confidence).${contextLine}\n\nThis is supportive guidance, not a medical diagnosis.`;
};

export const buildFallbackReply = (message) => {
  if (CRISIS_PATTERNS.some((pattern) => pattern.test(String(message || '')))) {
    return {
      reply:
        'I am really sorry you are feeling this much pain. Your safety matters right now. Please contact local emergency services immediately or reach out to a trusted person nearby. If you are in India, you can call 112 for emergency help. If you can, move away from anything you could use to harm yourself and stay with someone until help arrives.',
      emotion: 'crisis',
      confidence: 0.99,
      model: 'node-emotion-fallback',
      warning: 'Python chatbot unavailable; crisis language detected by backend fallback.',
    };
  }

  const result = scoreEmotions(message);
  const contextItems = retrieveContext(message, result.emotion);

  return {
    reply: responseForEmotion(result.emotion, message, result.confidence, contextItems),
    emotion: result.emotion,
    confidence: result.confidence,
    scores: result.scores,
    retrievedContext: contextItems,
    model: 'node-emotion-fallback',
    warning: 'Python chatbot unavailable; using backend fallback.',
  };
};
