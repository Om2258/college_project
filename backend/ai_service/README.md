# Python Emotion Chatbot

This service replaces Ollama for the AI Therapist feature. It detects emotion, retrieves relevant mental-health guidance from a local knowledge base, and generates a supportive response.

It works in two modes:

- Local mode: no API key required, uses the built-in RAG response generator.
- Gemini mode: set `GEMINI_API_KEY` for more natural ChatGPT-like answers grounded in the retrieved guidance.

## Start the model

From the project root:

```powershell
py -3 backend/ai_service/emotion_chatbot.py
```

If `py -3` is not available, install Python 3 and then run:

```powershell
python backend/ai_service/emotion_chatbot.py
```

The service runs on:

```txt
http://127.0.0.1:5055
```

## Optional Gemini mode

PowerShell:

```powershell
$env:GEMINI_API_KEY="your_api_key_here"
py -3 backend/ai_service/emotion_chatbot.py
```

The Node backend will call this Python service through:

```txt
POST http://127.0.0.1:5055/chat
```

You can override the service URL in `backend/.env`:

```txt
PYTHON_CHATBOT_URL=http://127.0.0.1:5055
```

## Endpoints

```txt
GET  /health
POST /chat
```

Request body:

```json
{
  "message": "I feel anxious about exams",
  "history": []
}
```

Response includes:

```json
{
  "reply": "...",
  "emotion": "anxiety",
  "confidence": 0.82,
  "retrievedContext": [
    {
      "title": "Exam Anxiety Plan",
      "score": 0.75
    }
  ],
  "model": "python-rag-emotion-chatbot-v2"
}
```
