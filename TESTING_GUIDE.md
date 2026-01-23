# 🧪 End-to-End Integration Testing & Data Flow Guide

This guide details exactly how to verify your integration, specifically focusing on the **Backend ↔️ Frontend Data Flow** and how to confirm everything is working at each step.

---

## 🟢 How to Know It's Working (The "Success Signals")

When you run `npm run dev` and open `http://localhost:3000`, look for these exact signs:

| Signal | Valid Status | Invalid (Broken) Status |
| :--- | :--- | :--- |
| **Session API** | Console says: <br>`[WebSocket] Session created successfully` | Console says: <br>`Failed to create session: 400` or `404` |
| **Navbar Badge** | **Green Dot** (Connected) | **Red Dot** (Disconnected) |
| **Console Log** | `[WebSocket] Connected to session: ...` | `WebSocket connection error` |
| **Network Tab** | `ws://...` endpoint is **green (101)** | `ws://...` endpoint is **red (failed)** |

---

## 🔄 Complete Data Flow Cycle (Step-by-Step)

This is the exact sequence of events that happens when a user runs a project. Open your **Browser DevTools > Network > WS (WebSocket)** tab to watch this live.

### Phase 1: Initialization

1.  **User Action**: Enters project description and clicks "Start".
2.  **Frontend Request (HTTP POST)**:
    -   **Endpoint**: `/api/sessions/`
    -   **Payload**: `{"workflow_type": "concept_agent", "initial_state": null}`
3.  **Backend Response**:
    -   **Success (200 OK)**: `{"session_id": "uuid-1234", ...}`
4.  **Frontend Action**:
    -   Internal: Calls `connect()` hook.
    -   **WebSocket Request**: Connects to `wss://concept-agent-api.tecnod8.me/ws/uuid-1234`
5.  **Data Flow**:
    -   **Frontend sends**: `{"type": "action_start", "payload": {"user_input": "..."}}`

---

### Phase 2: The "Thinking" Loop (Backend driving Frontend)

Once connected, the backend drives the UI. The frontend passively waits for these messages.

#### 📡 Incoming: Status & Thinking Updates
*You will see these streaming in the Console/Network tab while you wait.*

1.  **Thinking Step**:
    ```json
    {
      "type": "thinking_step",
      "payload": { "step_id": "1", "title": "Analyzing Requirements", "status": "in-progress" }
    }
    ```
    ✅ **Visual Check**: A "Thinking..." card appears in the chat UI with a spinner.

2.  **Thinking Substep**:
    ```json
    {
      "type": "thinking_substep",
      "payload": { "description": "Extracting keywords...", "status": "completed" }
    }
    ```
    ✅ **Visual Check**: Small text appears under the main thinking step item.

---

### Phase 3: Stage-Specific Data Flows

#### 📍 Stage 2: Clarification Questions
*The backend asks the user for more info.*

1.  **Backend Sends (`state_sync`)**:
    ```json
    {
      "type": "state_sync",
      "payload": {
        "clarification_questions": [
           {"id": 1, "question": "What is the payload capacity?"}
        ]
      }
    }
    ```
    ✅ **Visual Check**: The customized questions appear on the screen (replacing mock data).

2.  **User Action**: Fills answers and clicks "Submit".
3.  **Frontend Sends**:
    ```json
    {
      "type": "user_clarification",
      "payload": {
        "answers": ["50kg", "Industrial"]
      }
    }
    ```

#### 📍 Stage 3: Deep Research
*Agent does work, user waits.*

1.  **Backend Sends (`status_update`)**: `{"status": "researching"}`
2.  **Backend Sends (`state_sync`)**:
    ```json
    {
      "type": "state_sync",
      "payload": {
        "research_report": "## Market Analysis\nFound 5 competitors..."
      }
    }
    ```
    ✅ **Visual Check**: The Markdown research report renders in the main view.

#### 📍 Stage 5: Concept Selection
*Agent proposes options.*

1.  **Backend Sends (`state_sync`)**:
    ```json
    {
       "type": "state_sync",
       "payload": {
          "generated_concepts": [
             {"name": "Concept A", "architecture": "..."}
          ]
       }
    }
    ```
    ✅ **Visual Check**: Concept cards (A, B, C) appear.

2.  **User Action**: Selects "Concept A".
3.  **Frontend Sends**:
    ```json
    {
      "type": "action_response",
      "payload": {
        "action": "concept_selection",
        "selected_concept_index": 0
      }
    }
    ```

#### 📍 Stage 7: Final Visualization
*Agent generates images.*

1.  **User Action**: Clicks "Regenerate Image" with prompt "Make it blue".
2.  **Frontend Sends**:
    ```json
    {
      "type": "action_response",
      "payload": {
        "action": "image_feedback",
        "target_image_id": 5,
        "message": "Make it blue"
      }
    }
    ```

---

## 🛠 Troubleshooting: "Response Flow" Failures

If the flow stops at any point, check these specific things:

| Stoppage Point | Check This |
| :--- | :--- |
| **Starts but never connects** | Check `.env.local`. Is `NEXT_PUBLIC_WORKFLOW_TYPE=concept_agent`? |
| **Connected but no "Thinking"** | The backend might be silent. Check Backend Logs. Did it receive the `action_start` message? |
| **"Thinking" forever** | The backend is working but not sending `state_sync`. It might be stuck carrying out a long LLM task. Wait 30s. |
| **Mock data still showing** | If UI shows generic questions/concepts, the frontend isn't receiving `state_sync`. Check Network tab for incoming WS messages. |

## 🧪 Quick Verification Script

Run this in your **Browser Console** to verify the *entire* connection chain instantly:

```javascript
// 1. Create Session
const session = await fetch('/api/sessions/', {
    method: 'POST', 
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({workflow_type: 'concept_agent', initial_state: null})
}).then(r => r.json());
console.log("✅ Session ID:", session.session_id);

// 2. Connect WebSocket
const ws = new WebSocket(`wss://concept-agent-api.tecnod8.me/ws/${session.session_id}`);

ws.onopen = () => {
    console.log("✅ WebSocket Connected!");
    // 3. Send Start Signal
    ws.send(JSON.stringify({
        type: "action_start", 
        payload: {user_input: "Test Project"}
    }));
    console.log("✅ Start Signal Sent");
};

ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    console.log("📩 RECEIVED:", msg.type, msg);
};
```
