# Lumina

An AI-powered music intelligence platform with a Hono (Node.js) backend and a React + Vite frontend.

## Project Structure

```
Lumina/
├── backend/      # Hono + TypeScript API server (OpenRouter AI, Redis, CSV parsing)
└── frontend/     # React + Vite + TypeScript UI
```

## Getting Started

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your API keys
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Tech Stack

| Layer    | Technology                               |
|----------|------------------------------------------|
| Backend  | Hono, Node.js, TypeScript, OpenRouter AI |
| Frontend | React, Vite, TypeScript                  |
| Data     | Redis, CSV parsing, XLSX                 |

## Environment Variables

See [`backend/.env.example`](backend/.env.example) for required variables.
