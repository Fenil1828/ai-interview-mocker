# AI Interview Mocker (MERN Stack)

This project has been converted from Next.js/Drizzle/Neon/Clerk to a full **MERN Stack** (MongoDB, Express.js, React + Vite, Node.js) with JWT authentication, preserving the original UI, styling, routes, and features.

## Structure

- `server/` — Node.js + Express + Mongoose REST API + Gemini AI integration + JWT auth
- `client/` — React + Vite + React Router + Tailwind CSS + Radix UI frontend

## Environment Variables

### `server/.env`

Copy `server/.env.example` to `server/.env` and fill in:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai-interview-mocker
JWT_SECRET=your_random_secret_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-1.5-flash
INTERVIEW_QUESTION_COUNT=5
CLIENT_URL=http://localhost:5173
```

### `client/.env`

Already configured with defaults (copied from `client/.env.example`).

## Run Locally

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start the Express backend:
   ```bash
   npm run dev:server
   ```
3. Start the React frontend (in another terminal):
   ```bash
   npm run dev:client
   ```
4. Open `http://localhost:5173`.
