from __future__ import annotations

import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Dict, Iterable, List, Tuple
from urllib import request


HOST = "127.0.0.1"
PORT = 5055
SERVICE_DIR = Path(__file__).resolve().parent
KNOWLEDGE_BASE_PATH = SERVICE_DIR / "knowledge_base.json"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("REACT_APP_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")


EMOTION_KEYWORDS: Dict[str, Dict[str, int]] = {
    "anxiety": {
        "anxious": 4,
        "anxiety": 4,
        "panic": 5,
        "panicking": 5,
        "worried": 3,
        "worry": 3,
        "overthinking": 4,
        "nervous": 3,
        "scared": 3,
        "fear": 3,
        "restless": 2,
        "uneasy": 2,
        "tense": 2,
        "exam": 2,
        "presentation": 2,
    },
    "sadness": {
        "sad": 4,
        "depressed": 5,
        "depression": 5,
        "hopeless": 5,
        "lonely": 4,
        "alone": 3,
        "cry": 3,
        "crying": 4,
        "empty": 3,
        "numb": 3,
        "worthless": 5,
        "low": 3,
        "unmotivated": 3,
    },
    "anger": {
        "angry": 4,
        "anger": 4,
        "furious": 5,
        "irritated": 3,
        "annoyed": 3,
        "frustrated": 4,
        "hate": 3,
        "mad": 3,
        "resent": 3,
        "argument": 2,
    },
    "stress": {
        "stress": 4,
        "stressed": 4,
        "overwhelmed": 5,
        "pressure": 3,
        "deadline": 3,
        "busy": 2,
        "burnout": 5,
        "burned": 4,
        "tired": 2,
        "exhausted": 4,
        "tasks": 2,
        "workload": 3,
    },
    "sleep": {
        "sleep": 4,
        "insomnia": 5,
        "night": 2,
        "bed": 2,
        "tired": 2,
        "awake": 3,
        "dream": 2,
        "nightmare": 4,
        "rest": 2,
    },
    "joy": {
        "happy": 4,
        "good": 2,
        "great": 3,
        "excited": 3,
        "proud": 3,
        "better": 2,
        "calm": 2,
        "relieved": 3,
        "grateful": 3,
    },
}


CRISIS_PATTERNS = [
    r"\bkill myself\b",
    r"\bend my life\b",
    r"\bsuicide\b",
    r"\bsuicidal\b",
    r"\bself harm\b",
    r"\bself-harm\b",
    r"\bhurt myself\b",
    r"\bwant to die\b",
    r"\bcan't go on\b",
    r"\bcannot go on\b",
]


STOPWORDS = {
    "i",
    "me",
    "my",
    "am",
    "is",
    "are",
    "the",
    "a",
    "an",
    "and",
    "or",
    "to",
    "of",
    "in",
    "on",
    "for",
    "with",
    "this",
    "that",
    "it",
    "so",
    "very",
    "really",
    "feel",
    "feeling",
}


def load_knowledge_base() -> List[dict]:
    try:
        with KNOWLEDGE_BASE_PATH.open("r", encoding="utf-8") as file:
            records = json.load(file)
            return records if isinstance(records, list) else []
    except FileNotFoundError:
        return []


KNOWLEDGE_BASE = load_knowledge_base()


def tokenize(text: str) -> List[str]:
    return re.findall(r"[a-zA-Z']+", text.lower())


def contains_crisis_language(text: str) -> bool:
    normalized = text.lower()
    return any(re.search(pattern, normalized) for pattern in CRISIS_PATTERNS)


def score_emotions(text: str) -> Tuple[str, float, Dict[str, int]]:
    tokens = tokenize(text)
    joined = " ".join(tokens)
    scores = {emotion: 0 for emotion in EMOTION_KEYWORDS}

    for emotion, keywords in EMOTION_KEYWORDS.items():
        for keyword, weight in keywords.items():
            if " " in keyword:
                if keyword in joined:
                    scores[emotion] += weight
            else:
                scores[emotion] += tokens.count(keyword) * weight

    if any(word in tokens for word in ["not", "never", "no"]) and scores["joy"] > 0:
        scores["sadness"] += 2

    best_emotion = max(scores, key=scores.get)
    total = sum(max(value, 0) for value in scores.values())
    if scores[best_emotion] == 0:
        return "neutral", 0.45, scores

    confidence = min(0.95, 0.5 + (scores[best_emotion] / max(total, 1)) * 0.45)
    return best_emotion, round(confidence, 2), scores


def extract_focus_terms(text: str) -> List[str]:
    tokens = [token for token in tokenize(text) if token not in STOPWORDS and len(token) > 2]
    seen = set()
    focus_terms = []
    for token in tokens:
        if token not in seen:
            seen.add(token)
            focus_terms.append(token)
    return focus_terms[:4]


def keyword_overlap_score(query_tokens: List[str], text: str) -> float:
    text_tokens = set(tokenize(text))
    if not query_tokens or not text_tokens:
        return 0.0

    matches = sum(1 for token in query_tokens if token in text_tokens)
    return matches / max(len(set(query_tokens)), 1)


def retrieve_context(message: str, emotion: str, limit: int = 3) -> List[dict]:
    query_tokens = [token for token in tokenize(message) if token not in STOPWORDS and len(token) > 2]
    ranked = []

    for item in KNOWLEDGE_BASE:
        item_text = " ".join(
            [
                str(item.get("title", "")),
                str(item.get("content", "")),
                " ".join(item.get("keywords", [])),
                " ".join(item.get("emotions", [])),
            ]
        )
        score = keyword_overlap_score(query_tokens, item_text)

        if emotion in item.get("emotions", []):
            score += 0.35

        for keyword in item.get("keywords", []):
            if keyword.lower() in message.lower():
                score += 0.2

        ranked.append((score, item))

    ranked.sort(key=lambda pair: pair[0], reverse=True)
    return [
        {
            "id": item.get("id"),
            "title": item.get("title"),
            "content": item.get("content"),
            "score": round(score, 3),
        }
        for score, item in ranked[:limit]
        if score > 0
    ]


def format_context(context_items: List[dict]) -> str:
    if not context_items:
        return "No specific retrieved context was found."

    return "\n".join(
        f"- {item.get('title')}: {item.get('content')}" for item in context_items
    )


def recent_user_context(history: Iterable[dict]) -> str:
    user_messages = [
        str(item.get("text", "")).strip()
        for item in history or []
        if item.get("sender") == "user" and str(item.get("text", "")).strip()
    ]
    return user_messages[-1] if user_messages else ""


def call_gemini(message: str, emotion: str, confidence: float, history: Iterable[dict], context_items: List[dict]) -> str:
    if not GEMINI_API_KEY:
        return ""

    safe_history = list(history or [])[-8:]
    formatted_history = "\n".join(
        f"{'User' if item.get('sender') == 'user' else 'Assistant'}: {str(item.get('text', '')).strip()}"
        for item in safe_history
        if str(item.get("text", "")).strip()
    )

    system_prompt = (
        "You are a supportive AI mental wellness assistant for students. "
        "You are not a doctor and you do not diagnose. "
        "Use the detected emotion and retrieved knowledge to answer warmly. "
        "Keep the answer practical, concise, and safe. "
        "Use this structure: empathy, what might be happening, 2-3 coping steps, one gentle follow-up question. "
        "If self-harm risk appears, advise immediate local emergency/professional help."
    )
    prompt = f"""
{system_prompt}

Detected emotion: {emotion}
Emotion confidence: {confidence}

Retrieved mental-health guidance:
{format_context(context_items)}

Recent conversation:
{formatted_history or "No previous conversation."}

User message:
{message}
"""

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
        f"?key={GEMINI_API_KEY}"
    )
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}],
            }
        ],
        "generationConfig": {
            "temperature": 0.65,
            "maxOutputTokens": 420,
        },
    }

    try:
        body = json.dumps(payload).encode("utf-8")
        req = request.Request(
            endpoint,
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with request.urlopen(req, timeout=20) as response:
            data = json.loads(response.read().decode("utf-8"))

        candidates = data.get("candidates") or []
        parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
        text = "".join(str(part.get("text", "")) for part in parts).strip()
        return text
    except Exception:
        return ""


def response_for_emotion(
    emotion: str,
    message: str,
    confidence: float,
    history: Iterable[dict],
    context_items: List[dict],
) -> str:
    focus_terms = extract_focus_terms(message)
    focus = ", ".join(focus_terms) if focus_terms else "what you are carrying right now"
    previous_context = recent_user_context(history)
    continuity = ""
    if previous_context and previous_context.strip().lower() != message.strip().lower():
        continuity = "I am also keeping your earlier message in mind, so we can treat this as part of the same conversation. "

    if emotion == "anxiety":
        body = (
            f"{continuity}It sounds like anxiety may be showing up around {focus}. "
            "First, slow the moment down: breathe in for 4 counts, hold for 2, and breathe out for 6. "
            "Then write the worry in one sentence and ask: what is one tiny action I can take in the next 10 minutes?"
        )
    elif emotion == "sadness":
        body = (
            f"{continuity}I hear heaviness in what you shared, especially around {focus}. "
            "You do not have to solve everything at once. Try one caring action: drink water, sit near light, message one safe person, "
            "or write three lines about what hurt and what you need."
        )
    elif emotion == "anger":
        body = (
            f"{continuity}It makes sense that your system feels activated around {focus}. "
            "Before replying or deciding, give the anger somewhere safe to go: step away, unclench your jaw and hands, "
            "and write the sentence: 'What I actually need is...'."
        )
    elif emotion == "stress":
        body = (
            f"{continuity}This sounds stressful and overloaded, especially with {focus}. "
            "Let us make it smaller: list everything, circle only the top 2 urgent items, and choose a 20-minute first step. "
            "After that, take a 5-minute reset instead of pushing nonstop."
        )
    elif emotion == "sleep":
        body = (
            f"{continuity}Sleep difficulty can make emotions feel much louder. "
            "For tonight, keep it simple: dim lights, keep the phone away for 20 minutes, write tomorrow's worries on paper, "
            "and do a slow body scan from forehead to feet."
        )
    elif emotion == "joy":
        body = (
            f"{continuity}I am glad there is some positive energy here. "
            "Notice what helped create it, even if it was small, and try to repeat one part of that today. "
            "Good moments count too; they are useful data about what supports you."
        )
    else:
        body = (
            f"{continuity}I am here with you. From your message, I would start by naming the feeling and the situation: {focus}. "
            "Tell me what feels hardest right now, and we can break it into a smaller next step together."
        )

    if context_items:
        top_context = context_items[0]
        body += f"\n\nA helpful technique for this is {top_context.get('title')}: {top_context.get('content')}"

    return (
        f"{body}\n\n"
        f"Detected emotion: {emotion} ({int(confidence * 100)}% confidence). "
        "This is supportive guidance, not a medical diagnosis."
    )


def build_reply(message: str, history: Iterable[dict]) -> dict:
    if contains_crisis_language(message):
        return {
            "reply": (
                "I am really sorry you are feeling this much pain. Your safety matters right now. "
                "Please contact local emergency services immediately or reach out to a trusted person nearby. "
                "If you are in India, you can call 112 for emergency help. If you can, move away from anything you could use to harm yourself and stay with someone until help arrives."
            ),
            "emotion": "crisis",
            "confidence": 0.99,
            "model": "python-emotion-chatbot-v1",
            "warning": "Crisis language detected.",
        }

    emotion, confidence, scores = score_emotions(message)
    context_items = retrieve_context(message, emotion)
    gemini_reply = call_gemini(message, emotion, confidence, history, context_items)

    return {
        "reply": gemini_reply or response_for_emotion(emotion, message, confidence, history, context_items),
        "emotion": emotion,
        "confidence": confidence,
        "scores": scores,
        "retrievedContext": context_items,
        "model": f"gemini:{GEMINI_MODEL}+python-rag-emotion" if gemini_reply else "python-rag-emotion-chatbot-v2",
    }


class ChatbotHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(200, {"ok": True})

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "model": "python-rag-emotion-chatbot-v2",
                    "knowledgeBaseItems": len(KNOWLEDGE_BASE),
                    "geminiEnabled": bool(GEMINI_API_KEY),
                },
            )
            return
        self._send_json(404, {"error": "Endpoint not found."})

    def do_POST(self) -> None:
        if self.path != "/chat":
            self._send_json(404, {"error": "Endpoint not found."})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(content_length).decode("utf-8")
            payload = json.loads(raw_body or "{}")
            message = str(payload.get("message", "")).strip()
            history = payload.get("history", [])

            if not message:
                self._send_json(400, {"error": "Message is required."})
                return

            self._send_json(200, build_reply(message, history))
        except json.JSONDecodeError:
            self._send_json(400, {"error": "Invalid JSON body."})
        except Exception as exc:
            self._send_json(500, {"error": "Chatbot service failed.", "details": str(exc)})

    def log_message(self, format: str, *args) -> None:
        print("%s - %s" % (self.address_string(), format % args))


def run() -> None:
    server = ThreadingHTTPServer((HOST, PORT), ChatbotHandler)
    print(f"Python emotion chatbot running at http://{HOST}:{PORT}")
    print("Health check: http://127.0.0.1:5055/health")
    server.serve_forever()


if __name__ == "__main__":
    run()
