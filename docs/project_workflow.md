# Mental Health Application Workflow

## Workflow Summary

The workflow of the Mental Health Application begins when a user accesses the React web interface. New users register by providing personal details and an optional profile image, while existing users log in with their username and password. After authentication, the user is redirected to protected application modules such as profile management, mood tracking, journaling, anonymous sharing, quiz, and AI therapist support. Each module sends HTTP requests to the Express backend, where the request is processed by the relevant controller and persisted in MongoDB when required.

The AI therapist workflow uses the custom Python Emotion-RAG model located in `backend/ai_service`. The backend forwards the user message to this service, which checks for crisis language, detects emotion using weighted keyword scoring, retrieves relevant mental-health guidance from `knowledge_base.json`, and generates a supportive response.

## Figure 1. User-Level Application Workflow

```mermaid
flowchart TD
    START([Start]) --> HOME[Open Mental Health Application]
    HOME --> AUTH{Registered User?}

    AUTH -->|No| SIGNUP[Create Account]
    SIGNUP --> SAVEUSER[Store User Profile in MongoDB]
    SAVEUSER --> LOGIN[Login]

    AUTH -->|Yes| LOGIN
    LOGIN --> CHECK{Valid Credentials?}
    CHECK -->|No| ERROR[Show Login Error]
    ERROR --> LOGIN
    CHECK -->|Yes| DASH[Access Protected User Modules]

    DASH --> PROFILE[Manage Profile]
    DASH --> MOOD[Track Daily Mood]
    DASH --> JOURNAL[Create or Manage Journal]
    DASH --> ANON[Share Anonymous Post]
    DASH --> QUIZ[Take Mood Quiz]
    DASH --> THERAPIST[Use AI Therapist]

    PROFILE --> DB[(MongoDB)]
    MOOD --> DB
    JOURNAL --> DB
    ANON --> DB
    THERAPIST --> AI[Custom Python Emotion-RAG Model]
    AI --> RESPONSE[Display Supportive Response]

    PROFILE --> DASH
    MOOD --> DASH
    JOURNAL --> DASH
    ANON --> DASH
    QUIZ --> DASH
    RESPONSE --> DASH
```

## Figure 2. Backend Processing Workflow

```mermaid
flowchart TD
    REQ[Frontend HTTP Request] --> API[Express API Router]
    API --> TYPE{Request Type}

    TYPE -->|User/Profile| USERCTRL[User Controller]
    TYPE -->|Journal| JOURNALCTRL[Journal Controller]
    TYPE -->|Mood| MOODCTRL[Mood Controller]
    TYPE -->|Anonymous Post| ANONCTRL[Anonymous Controller]
    TYPE -->|AI Therapist| AICTRL[AI Controller]

    USERCTRL --> USERDB[(User Collection)]
    JOURNALCTRL --> JOURNALDB[(Journal Collection)]
    MOODCTRL --> MOODDB[(Mood Collection)]
    ANONCTRL --> ANONDB[(Anonymous Collection)]

    AICTRL --> USERDB
    AICTRL --> MODEL[Custom Python Emotion-RAG Model]
    MODEL --> CRISIS{Crisis Language?}
    CRISIS -->|Yes| SAFETY[Return Immediate Safety Guidance]
    CRISIS -->|No| EMOTION[Detect Emotion and Confidence]
    EMOTION --> RETRIEVE[Retrieve Context from Knowledge Base]
    RETRIEVE --> GENERATE[Generate Supportive Response]

    USERDB --> RES[JSON Response]
    JOURNALDB --> RES
    MOODDB --> RES
    ANONDB --> RES
    SAFETY --> RES
    GENERATE --> RES
    RES --> UI[Update React Interface]
```

## Step-by-Step Workflow Description

1. User access: The user opens the web application in a browser and interacts with the React frontend.

2. Authentication: The user signs up or logs in. During signup, user details are saved in MongoDB and the password is hashed before storage. During login, credentials are verified against the stored user record.

3. Route protection: After login, protected pages are displayed only when the locally stored user session values match the username in the route.

4. Module selection: The user chooses a feature such as profile update, mood tracking, journaling, anonymous sharing, quiz, or AI therapist.

5. API request: The frontend sends the selected operation to the Express backend using REST API calls.

6. Controller execution: The Express router forwards the request to the appropriate controller. The controller validates input, performs business logic, and communicates with MongoDB or the AI service.

7. Database operation: MongoDB stores and retrieves user profiles, journals, daily moods, anonymous posts, and AI therapist search history.

8. AI therapist processing: For therapist requests, the backend forwards the message to the custom Python Emotion-RAG model. The model checks for crisis language, detects emotion using weighted keyword scoring, retrieves matching guidance from `knowledge_base.json`, and generates a supportive response.

9. Response delivery: The backend returns a JSON response to the frontend.

10. User feedback: The React interface updates the page and displays the result, such as saved mood data, journal entries, anonymous posts, or AI therapist replies.

## Suggested Caption

Figure 1 shows the user-level workflow of the proposed mental health application. After authentication, the user can access protected modules such as profile management, mood tracking, journaling, anonymous sharing, quiz, and AI therapist support. User actions are processed through the backend and stored in MongoDB, while therapist messages are handled by the custom Python Emotion-RAG model.

