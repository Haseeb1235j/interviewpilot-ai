# InterviewPilot AI — Premium Full-Stack AI Interview Coach SaaS

Welcome to **InterviewPilot AI** — a production-grade practice interview preparation platform featuring real-time streaming feedback, a 3D avatar interviewer with lip-syncing capabilities, a voice-only practice lounge, a resume parser, performance radar charts, and study plan generators.

---

## ⚠️ ETHICAL PRACTICE BOUNDARY
This application is designed **strictly for training and practice simulations**. 
- It **does not** provide live hidden overlays to cheat during interviews.
- It **does not** attend interviews on behalf of users.
- Every simulated session, avatar studio view, and report features the clear warning:
  > **"This is a practice simulation. Do not use in real interviews."**

---

## 🏗️ Project Architecture Overview

```
InterviewPilot/
├── client/                        # React + Vite frontend
│   ├── src/
│   │   ├── components/            # Shared layouts, UI atoms, 3D avatar canvases
│   │   ├── pages/                 # Dashboard, Rooms, StudyPlan, Reports
│   │   ├── hooks/                 # useInterview, useVoice, useStreaming, useStorage
│   │   ├── store/                 # Zustand global stores (interview, user)
│   │   ├── services/              # API and Axios typed services
│   │   └── constants/             # Roles, visemes, and types
├── server/                        # Node.js + Express backend
│   ├── ai/                        # Unified AI routing client & OpenAI/Anthropic/Mock providers
│   ├── routes/                    # API endpoints for AI, Resume parsing, Voice, and Avatar
│   ├── middleware/                # Error, Rate-limiting, and Ethics validation
│   └── parsers/                   # PDF/DOCX file extractors
└── README.md
```

---

## 🚀 Setup & Run Instructions

Follow these steps to run the application locally on your machine.

### 1. Prerequisites
- **Node.js**: Version 18.0.0 or higher is required.

### 2. Backend Setup
1. Open a terminal and navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Create your `.env` configuration file:
   ```bash
   cp .env.example .env
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   *The server starts listening on port 3001.*

### 3. Frontend Setup
1. Open a new terminal and navigate to the `client` folder:
   ```bash
   cd client
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser:
   [http://localhost:5173](http://localhost:5173)

---

## 🔶 Demo Mode vs. Real AI Mode

Out of the box, the application is configured to run in **Demo Mode (Mock Provider)**. You do not need to configure any API keys to start practicing.

- **Demo Mode**: If `OPENAI_API_KEY` is left blank in the server `.env`, the system will dynamically supply high-fidelity mock questions, detailed scoring parameters, and simulate character streaming chunks character-by-character.
- **Production Mode**: To use real AI model connections, update your backend `.env` variables:
  ```env
  AI_PROVIDER=openai # or "anthropic"
  OPENAI_API_KEY=sk-your-openai-api-key-here
  ```
  The app will automatically switch from orange "Demo Mode" badges to green "Real AI Active" badges.
