# Concept Agent

Concept Agent frontend (Next.js) with backend API + WebSocket support.

## Local setup

1. **Backend** – Run your backend on port **7999** (e.g. `http://localhost:7999`).
2. **Frontend** – From project root:
   ```bash
   pnpm install
   pnpm dev
   ```
   Or with npm: `npm install` then `npm run dev`.

3. **Port** – The app talks to `http://localhost:7999` and `ws://localhost:7999` by default. To use another port, set in `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:YOUR_PORT
   NEXT_PUBLIC_WS_URL=ws://localhost:YOUR_PORT
   ```

Open [http://localhost:3000](http://localhost:3000) after the frontend is running.