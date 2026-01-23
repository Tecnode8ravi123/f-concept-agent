# Why WebSocket Shows "Disconnected" in Navbar

## 🔴 Problem
The navbar always shows "Disconnected" (red badge) even though you're trying to connect.

## 🔍 Root Cause

The WebSocket shows as "Disconnected" because **session creation is failing**, which prevents the WebSocket from ever connecting.

### Connection Flow:
```
1. User clicks "Start Project"
   ↓
2. Frontend calls connect(userInput)
   ↓
3. Tries to create session: POST /api/sessions/
   ↓
4. ❌ FAILS: "Invalid workflow type" (400 error)
   ↓
5. WebSocket connection NEVER happens (it only runs after successful session creation)
   ↓
6. isConnected stays false → Navbar shows "Disconnected"
```

## ✅ Solution

### Step 1: Fix the Workflow Type Error

The session creation is failing because your backend doesn't accept `"concept_generation"` as a valid workflow type.

**Find the correct workflow type:**
```bash
node test-workflow-type.js
```

This will test common variations and show which one your backend accepts.

### Step 2: Update .env.local

After finding the correct workflow type, update `.env.local`:

```env
NEXT_PUBLIC_WORKFLOW_TYPE=YOUR_CORRECT_TYPE_HERE
```

For example, if the test shows `"concept-generation"` works:
```env
NEXT_PUBLIC_WORKFLOW_TYPE=concept-generation
```

### Step 3: Restart Frontend Server

**IMPORTANT:** After changing `.env.local`, restart your server:

```bash
# Stop server (Ctrl+C)
npm run dev
```

### Step 4: Test Again

Now when you start a workflow:
1. ✅ Session creation succeeds
2. ✅ WebSocket connects
3. ✅ Navbar shows green "Connected" badge

## 🔄 Expected Flow After Fix

```
1. User clicks "Start Project"
   ↓
2. Frontend calls connect(userInput)
   ↓
3. ✅ Creates session: POST /api/sessions/ → SUCCESS
   ↓
4. ✅ Gets session_id from response
   ↓
5. ✅ Connects WebSocket: ws://localhost:8000/ws/{sessionId}
   ↓
6. ✅ WebSocket.onopen fires → isConnected = true
   ↓
7. ✅ Navbar shows green "Connected" badge
```

## 🧪 How to Verify

### Check Console Logs:
You should see:
```
[Config] API Base URL: http://localhost:8000
[Config] WebSocket Base URL: ws://localhost:8000
[Config] Workflow Type: concept-generation  ← Should match your backend
[WebSocket] Creating session with body: {...}
[WebSocket] Session created successfully: {session_id: "..."}
[WebSocket] Connected to session: <session-id>
```

### Check Navbar:
- ✅ Green badge with WiFi icon = Connected
- ❌ Red badge with WiFiOff icon = Disconnected

### Check Network Tab:
- ✅ `POST /api/sessions/` → Status 200
- ✅ `WS /ws/{sessionId}` → Status 101 Switching Protocols

## 📝 Summary

**The "Disconnected" status is correct** - it's showing that the WebSocket is NOT connected because session creation is failing.

**Fix the workflow type first**, then the WebSocket will connect automatically, and the navbar will show "Connected".

## 🆘 Still Disconnected After Fix?

If you fix the workflow type but still see "Disconnected":

1. **Check backend is running** - `http://localhost:8000` should respond
2. **Check WebSocket server** - Backend should have WebSocket endpoint
3. **Check console errors** - Look for connection errors
4. **Check Network tab** - See if WebSocket connection is attempted
5. **Check .env.local** - Make sure values are correct
6. **Restart server** - After changing .env.local, restart is required


