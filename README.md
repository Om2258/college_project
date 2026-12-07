# Mental Health App

## Requirements

- Node.js and npm
- MongoDB (a local server or a MongoDB Atlas connection string)
- Python 3 for the optional AI therapist service

## Setup

Install the JavaScript dependencies:

```sh
cd backend && npm ci
cd ../frontend && npm ci --legacy-peer-deps
```

The frontend needs `--legacy-peer-deps` because `react-notification-badge`
declares a React 16 peer dependency while this app uses React 18.

Create the backend environment file:

```sh
cp backend/.env.example backend/.env
```

The defaults use a local MongoDB database and port `8000`, which matches the API
URLs used by the frontend. Start a local MongoDB server, or update `MONGODB_URL`
with your MongoDB Atlas connection string. Replace `SESSION_SECRET` with a
random value. Keep `.env` local and do not commit credentials.

## Run

Start MongoDB, then run each service in its own terminal from the project root:

```sh
cd backend && npm start
```

```sh
python3 backend/ai_service/emotion_chatbot.py
```

```sh
cd frontend && npm start
```

The frontend is available at `http://localhost:3000`, the API at
`http://localhost:8000`, and the optional AI service at `http://127.0.0.1:5055`.
The AI service works locally without an API key; `GEMINI_API_KEY` is optional.
# college_project
