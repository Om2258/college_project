# Mental Health Application Architecture

## Research Paper Summary

The proposed Mental Health Application follows a modular MERN-based architecture with a React client, an Express/Node.js REST API, MongoDB persistence through Mongoose models, and a separate Python-based AI wellness service. The frontend provides user-facing modules for authentication, profile management, mood tracking, journaling, anonymous sharing, mood quiz access, and AI therapist interaction. The backend acts as the central application layer, handling API routing, validation, file uploads, database operations, and communication with the AI service. MongoDB stores user profiles, journals, mood logs, anonymous posts, uploaded media paths, and AI therapist search history. The AI service uses a custom emotion-aware retrieval model that detects user emotion, checks crisis language, retrieves relevant mental-health guidance from a local knowledge base, and generates supportive responses.

## Figure 1. Overall System Architecture

```mermaid
flowchart LR
    U[User] --> B[Web Browser]
    B --> F[React Frontend]

    F -->|HTTP/REST via Axios| API[Express.js Backend API]

    API --> AUTH[Authentication and Profile Controller]
    API --> JOURNAL[Journal Controller]
    API --> MOOD[Mood Controller]
    API --> ANON[Anonymous Sharing Controller]
    API --> AICTRL[AI Therapist Controller]
    API --> FILES[Multer File Upload Layer]

    AUTH --> DB[(MongoDB Database)]
    JOURNAL --> DB
    MOOD --> DB
    ANON --> DB
    AICTRL --> DB
    FILES --> LOCAL[Local Upload Storage]

    AICTRL -->|POST /chat| PY[Custom Python Emotion-RAG Model]
    PY --> KB[Local Knowledge Base JSON]
    PY -->|Emotion, confidence, reply| AICTRL

    API -->|JSON response| F
    F -->|Rendered UI| B
```

## Architectural Layers

| Layer | Main Technology | Responsibility |
|---|---|---|
| Presentation Layer | React, React Router, CSS/Tailwind/UI libraries | Provides screens for login, signup, profile, journal, mood tracker, anonymous sharing, quiz, and AI therapist. Protects user routes on the client using stored session information. |
| API Layer | Node.js, Express.js | Exposes REST endpoints, receives client requests, applies middleware, routes requests to controllers, and returns JSON responses. |
| Business Logic Layer | Express controllers | Implements user management, journal CRUD, mood logging, anonymous post creation/retrieval, and AI therapist request handling. |
| Persistence Layer | MongoDB, Mongoose | Stores users, journals, moods, anonymous posts, therapist search history, and references to uploaded files. |
| File Storage Layer | Multer, local directories | Stores profile images and journal cover images in backend upload folders. |
| AI Service Layer | Python HTTP server, custom emotion scoring, RAG knowledge base, built-in response generator | Detects emotion, retrieves relevant mental-health guidance, generates a supportive response, and handles crisis-language detection. |

## Core Backend Modules

| Module | Files | Function |
|---|---|---|
| Server bootstrap | `backend/server.js` | Initializes Express, CORS, sessions, Passport middleware, static upload paths, database connection, and route mounting. |
| Routes | `backend/routes/route.js` | Defines application endpoints for users, journals, moods, anonymous posts, and AI therapist chat/history. |
| User module | `user-controller.js`, `userModel.js` | Handles signup, login, profile retrieval, profile update, deletion, password hashing, and therapist history storage. |
| Journal module | `journal-controller.js`, `journalModel.js` | Creates, reads, updates, and deletes user journals and links journal IDs to the user document. |
| Mood module | `mood-controller.js`, `moodSchema.js` | Stores one mood entry per user per calendar day and retrieves mood history in reverse chronological order. |
| Anonymous sharing module | `anonymous-controller.js`, `anonymousSchema.js` | Allows anonymous post creation and retrieval without exposing a user identity in the post record. |
| AI therapist module | `ai-controller.js`, `emotion_chatbot.py` | Saves therapist queries, forwards chat requests to Python, and returns emotion-aware wellness responses. |

## Figure 2. AI Therapist Request Flow

```mermaid
sequenceDiagram
    participant User
    participant React as React Therapist UI
    participant Express as Express AI Controller
    participant Mongo as MongoDB
    participant Model as Custom Python Emotion-RAG Model
    participant KB as Local Knowledge Base

    User->>React: Enters message
    React->>Express: POST /api/therapist-chat
    Express->>Mongo: Save recent therapist query
    Express->>Model: POST /chat with message and recent history
    Model->>Model: Preprocess text and tokenize input
    Model->>Model: Detect crisis language
    Model->>Model: Score emotions using weighted keyword model
    Model->>KB: Retrieve relevant mental-health guidance
    KB-->>Model: Matching coping strategies and context
    Model->>Model: Generate supportive response using retrieved context
    Model-->>Express: Reply, emotion, confidence, retrieved context
    Express-->>React: JSON response
    React-->>User: Display AI therapist reply
```

## Data Model Overview

| Collection | Key Fields | Description |
|---|---|---|
| `users` | `email`, `name`, `password`, `username`, `gender`, `age`, `bio`, `profilePicture`, `journals`, `therapistSearchHistory` | Stores account and profile data. Passwords are hashed before saving. The `journals` field references journal documents. |
| `journals` | `title`, `article`, `coverPicture`, `tags`, timestamps | Stores personal journal entries created by users. |
| `moods` | `user`, `date`, `mood`, timestamps | Stores daily mood entries linked to a user. |
| `anonymous` | `title`, `article`, `options`, `tags`, timestamps | Stores anonymous community posts. |

## Main Data Flows

1. User authentication and profile flow: The user signs up or logs in through the React interface. The Express user controller validates the request, stores or retrieves user data from MongoDB, and returns user information to the frontend. Protected frontend routes verify locally stored session values before rendering private pages.

2. Journal flow: A user creates a journal entry with title, article, tags, and optionally a cover image. The backend stores uploaded images through Multer, creates the journal document in MongoDB, and appends the journal reference to the user document.

3. Mood tracking flow: The frontend submits a mood value and date for a specific username. The backend resolves the user, normalizes the date to a calendar day, and upserts the mood entry so that each user has one mood record per day.

4. Anonymous sharing flow: Users submit anonymous posts containing title, article, and tags. The backend stores these posts in a separate collection and retrieves them for the anonymous sharing feed.

5. AI therapist flow: The frontend sends the user's message and recent conversation history to the Express API. The API saves the query history, forwards the request to the Python chatbot service, and returns the generated response with emotion metadata to the frontend.

## Suggested Caption

Figure 1 illustrates the layered architecture of the proposed mental health application. The React frontend communicates with an Express.js backend through REST APIs. The backend coordinates user management, journaling, mood tracking, anonymous sharing, file uploads, and AI therapist requests. MongoDB provides persistent storage, while a separate custom Python Emotion-RAG model performs crisis screening, emotion detection, knowledge-base retrieval, and supportive response generation.
