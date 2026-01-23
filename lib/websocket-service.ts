import type {
  OutgoingMessage,
  IncomingMessage,
  AgentState,
  SessionCreateResponse,
} from "./websocket-types"
import { API_ENDPOINTS, WS_ENDPOINTS, WORKFLOW_TYPE } from "./config"

// Create a new session
export async function createSession(userInput: string): Promise<SessionCreateResponse> {
  const requestBody = {
    workflow_type: WORKFLOW_TYPE,
    initial_state: null,
  }

  console.log("[WebSocket] Creating session with body:", JSON.stringify(requestBody))

  const response = await fetch(API_ENDPOINTS.SESSIONS, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  })

  if (!response.ok) {
    const errText = await response.text()
    console.error("[WebSocket] Session creation failed:", response.status, errText)
    throw new Error(`Failed to create session: ${response.status} - ${errText}`)
  }

  const data = await response.json()
  console.log("[WebSocket] Session created successfully:", data)
  return data
}

// Get session by ID
export async function getSessionById(sessionId: string): Promise<any> {
  const response = await fetch(API_ENDPOINTS.SESSION_BY_ID(sessionId), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch session: ${response.status}`)
  }

  return await response.json()
}

// WebSocket connection manager
export class WebSocketService {
  private ws: WebSocket | null = null
  private sessionId: string
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10 // ✅ Increased for long operations
  private reconnectDelay = 2000
  private shouldReconnect = true
  private heartbeatInterval: NodeJS.Timeout | null = null // ✅ Re-added heartbeat
  private lastMessageTime: number = Date.now()
  private connectionCheckInterval: NodeJS.Timeout | null = null
  private isReconnecting = false // ✅ Prevent multiple simultaneous reconnection attempts

  // Event handlers
  public onStateSync: ((state: AgentState) => void) | null = null
  public onStatusUpdate: ((status: string, stage?: string) => void) | null = null
  public onThinkingStep: ((stepId: string, title: string, status: string) => void) | null = null
  public onThinkingSubstep: ((stepId: string, substepId: string, description: string, status: string) => void) | null = null
  public onError: ((message: string) => void) | null = null
  public onConnected: (() => void) | null = null
  public onDisconnected: (() => void) | null = null
  public onWorkflowComplete: ((payload: any) => void) | null = null

  constructor(sessionId: string) {
    this.sessionId = sessionId
  }

  // Connect to WebSocket
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = WS_ENDPOINTS.SESSION(this.sessionId)
        console.log("[WebSocket] Connecting to:", wsUrl)
        
        this.ws = new WebSocket(wsUrl)

        this.ws.onopen = () => {
          console.log("[WebSocket] ✓ Connected to session:", this.sessionId)
          this.reconnectAttempts = 0 // ✅ Reset on successful connection
          this.isReconnecting = false
          this.lastMessageTime = Date.now()
          this.startHeartbeat() // ✅ Start heartbeat
          this.startConnectionCheck() // ✅ Monitor connection health
          this.onConnected?.()
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.lastMessageTime = Date.now() // ✅ Update last message time
          this.handleMessage(event.data)
        }

        this.ws.onerror = (error) => {
          console.error("[WebSocket] ✗ Error:", error)
          this.onError?.("WebSocket connection error")
        }

        this.ws.onclose = (event) => {
          console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
          console.log("[WebSocket] ✗ Disconnected")
          console.log("[WebSocket] Code:", event.code)
          console.log("[WebSocket] Reason:", event.reason || "No reason provided")
          console.log("[WebSocket] Was Clean:", event.wasClean)
          console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
          
          this.stopHeartbeat() // ✅ Stop heartbeat
          this.stopConnectionCheck() // ✅ Stop connection monitoring
          this.onDisconnected?.()
          
          // ✅ Auto-reconnect for abnormal closures (not manual disconnect)
          // Code 1006 = Abnormal closure (connection lost)
          // Code 1000 = Normal closure (manual disconnect)
          if (event.code !== 1000 && this.shouldReconnect && !this.isReconnecting) {
            console.log("[WebSocket] ⚠️ Connection lost during operation - will auto-reconnect")
            console.log("[WebSocket] This is normal during long backend processing (7-8 minutes)")
            console.log("[WebSocket] Backend processing continues - you'll receive updates after reconnection")
            this.attemptReconnect()
          } else if (event.code === 1000) {
            console.log("[WebSocket] ✓ Clean disconnect (manual)")
          } else if (this.isReconnecting) {
            console.log("[WebSocket] ⏳ Already attempting to reconnect...")
          }
        }
      } catch (error) {
        console.error("[WebSocket] ✗ Connection error:", error)
        reject(error)
      }
    })
  }

  // ✅ Start heartbeat - send ping every 60 seconds to keep connection alive
  // Increased from 30s to 60s to reduce connection overhead
  private startHeartbeat() {
    this.stopHeartbeat() // Clear any existing interval
    
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        console.log("[WebSocket] → Sending heartbeat ping")
        try {
          this.send({ type: "ping", payload: {} })
        } catch (error) {
          console.error("[WebSocket] ✗ Failed to send heartbeat:", error)
        }
      }
    }, 60000) // Every 60 seconds (reduced frequency to avoid disconnects)
    
    console.log("[WebSocket] ✓ Heartbeat started (60s interval)")
  }

  // ✅ Stop heartbeat
  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
      console.log("[WebSocket] Heartbeat stopped")
    }
  }

  // ✅ Monitor connection health - check if we've received any messages recently
  // During long operations (7-8 minutes), it's normal to not receive messages
  private startConnectionCheck() {
    this.stopConnectionCheck()
    
    this.connectionCheckInterval = setInterval(() => {
      const timeSinceLastMessage = Date.now() - this.lastMessageTime
      const maxIdleTime = 600000 // 10 minutes - normal for long backend processing
      
      if (timeSinceLastMessage > maxIdleTime && this.isConnected()) {
        console.warn("[WebSocket] ⚠️ No messages received for", Math.round(timeSinceLastMessage / 1000), "seconds")
        console.warn("[WebSocket] This is normal during long backend processing (7-8 minutes)")
        console.warn("[WebSocket] Connection is still alive - waiting for backend response")
      }
    }, 120000) // Check every 2 minutes (less aggressive)
  }

  // ✅ Stop connection monitoring
  private stopConnectionCheck() {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval)
      this.connectionCheckInterval = null
    }
  }

  // Handle incoming messages
  private handleMessage(data: string) {
    try {
      const message: IncomingMessage = JSON.parse(data)

      // ✅ Enhanced logging - show timestamp and full message
      const timestamp = new Date().toISOString().split('T')[1].slice(0, 12)
      console.log(`[WebSocket] [${timestamp}] ← Received:`, message.type)
      
      // Log full message for debugging (except pong to reduce noise)
      if (message.type !== 'pong') {
        console.log(`[WebSocket] Full message:`, JSON.stringify(message, null, 2))
      }
      
      // Log payload for important message types
      if (message.type === 'state_sync') {
        console.log(`[WebSocket] State sync - last_completed_stage:`, message.payload.last_completed_stage)
        console.log(`[WebSocket] State sync - pending_user_action:`, message.payload.pending_user_action)
      } else if (message.type === 'status_update') {
        console.log(`[WebSocket] Status update:`, message.payload)
      }

      switch (message.type) {
        case "state_sync":
          this.onStateSync?.(message.payload)
          break

        case "status_update":
        case "status_updated":
          this.onStatusUpdate?.(message.payload.status, message.payload.stage)
          break

        case "thinking_step":
          this.onThinkingStep?.(message.payload.step_id, message.payload.title, message.payload.status)
          break

        case "thinking_substep":
          this.onThinkingSubstep?.(
            message.payload.step_id,
            message.payload.substep_id,
            message.payload.description,
            message.payload.status,
          )
          break

        case "workflow_complete":
          console.log("[WebSocket] ✓ Workflow completed:", message.payload)
          this.onWorkflowComplete?.(message.payload)
          break

        case "error":
          console.error("[WebSocket] ✗ Backend error:", message.payload.message)
          this.onError?.(message.payload.message)
          break

        case "pong":
          // Heartbeat response
          console.log("[WebSocket] ← Pong received - connection alive")
          break

        default:
          console.log("[WebSocket] Unknown message type:", message.type, message.payload)
      }
    } catch (error) {
      console.error("[WebSocket] ✗ Failed to parse message:", error, "Raw data:", data)
    }
  }

  // Send message to backend
  send(message: OutgoingMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const messageStr = JSON.stringify(message)
      const timestamp = new Date().toISOString().split('T')[1].slice(0, 12)
      
      // Don't log ping messages to reduce noise
      if (message.type !== 'ping') {
        console.log(`[WebSocket] [${timestamp}] → Sending:`, message.type)
        console.log(`[WebSocket] Full outgoing message:`, JSON.stringify(message, null, 2))
      }
      
      this.ws.send(messageStr)
    } else {
      console.error("[WebSocket] ✗ Cannot send message - connection not open")
      console.error("[WebSocket] ReadyState:", this.ws?.readyState)
      this.onError?.("WebSocket not connected")
    }
  }

  // Start workflow with user input
  startWorkflow(userInput: string) {
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Starting workflow")
    console.log("[WebSocket] User input:", userInput.substring(0, 50) + "...")
    console.log("[WebSocket] ══════════════════════════")
    this.send({
      type: "action_start",
      payload: { user_input: userInput },
    })
  }

  // Submit clarification answers
  submitClarificationAnswers(answers: string[]) {
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Submitting clarification answers")
    console.log("[WebSocket] Answers count:", answers.length)
    console.log("[WebSocket] First answer:", answers[0]?.substring(0, 50) + "...")
    console.log("[WebSocket] ⚠️ NOTE: Backend may take 7-8 minutes to process")
    console.log("[WebSocket] ══════════════════════════")
    
    if (!this.isConnected()) {
      console.error("[WebSocket] ✗ Cannot submit answers - not connected")
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }

    try {
      this.send({
        type: "user_clarification",
        payload: {
          answers: answers,
        },
      })
      console.log("[WebSocket] ✓ Clarification answers sent successfully")
      console.log("[WebSocket] ⏳ Waiting for backend response (this may take 7-8 minutes)...")
      console.log("[WebSocket] 💓 Heartbeat will keep connection alive")
    } catch (error) {
      console.error("[WebSocket] ✗ Error sending clarification answers:", error)
      this.onError?.("Failed to send clarification answers")
    }
  }

  // Select a concept
  selectConcept(conceptIndex: number) {
    console.log("[WebSocket] → Selecting concept:", conceptIndex)
    this.send({
      type: "action_response",
      payload: {
        action: "concept_selection",
        selected_concept_index: conceptIndex,
      },
    })
  }

  // Submit concept feedback
  submitConceptFeedback(feedback: string) {
    console.log("[WebSocket] → Submitting concept feedback")
    this.send({
      type: "action_response",
      payload: {
        action: "concept_feedback",
        concept_feedback: feedback,
      },
    })
  }

  // Submit image feedback
  submitImageFeedback(targetImageId: number, message: string) {
    console.log("[WebSocket] → Submitting image feedback")
    this.send({
      type: "action_response",
      payload: {
        action: "image_feedback",
        target_image_id: targetImageId,
        message: message,
      },
    })
  }

  // Attempt reconnection with exponential backoff
  private attemptReconnect() {
    if (this.isReconnecting) {
      console.log("[WebSocket] ⏳ Reconnection already in progress...")
      return
    }

    if (this.reconnectAttempts < this.maxReconnectAttempts && this.shouldReconnect) {
      this.isReconnecting = true
      this.reconnectAttempts++
      
      // ✅ Exponential backoff: 2s, 4s, 8s, 16s, max 30s
      const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000)
      
      console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
      console.log(`[WebSocket] ⟳ Attempting reconnect ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
      console.log(`[WebSocket] Will retry in ${delay}ms (exponential backoff)`)
      console.log("[WebSocket] ⚠️ Important: Backend processing continues even if connection drops")
      console.log("[WebSocket] After reconnection, you'll receive all state updates")
      console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

      setTimeout(() => {
        if (this.shouldReconnect && !this.isConnected()) {
          console.log("[WebSocket] → Reconnecting now...")
          this.connect()
            .then(() => {
              console.log("[WebSocket] ✓ Reconnected successfully!")
              console.log("[WebSocket] Backend will send current state via state_sync")
              this.isReconnecting = false
              this.reconnectAttempts = 0 // ✅ Reset on success
            })
            .catch((error) => {
              console.error("[WebSocket] ✗ Reconnection failed:", error)
              this.isReconnecting = false
              // Try again if we haven't exceeded max attempts
              if (this.reconnectAttempts < this.maxReconnectAttempts && this.shouldReconnect) {
                this.attemptReconnect()
              } else {
                console.error("[WebSocket] ✗ Max reconnection attempts reached")
                this.onError?.("Connection lost after multiple attempts. Backend may still be processing - please refresh the page.")
              }
            })
        } else {
          this.isReconnecting = false
          if (this.isConnected()) {
            console.log("[WebSocket] ✓ Already connected, skipping reconnect")
          }
        }
      }, delay)
    } else {
      console.error("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
      console.error("[WebSocket] ✗ Max reconnection attempts reached")
      console.error("[WebSocket] Backend may still be processing - check status")
      console.error("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
      this.isReconnecting = false
      this.onError?.("Connection lost after multiple attempts. Backend may still be processing - please refresh the page.")
    }
  }

  // Disconnect
  disconnect() {
    console.log("[WebSocket] Disconnecting...")
    this.shouldReconnect = false
    this.stopHeartbeat()
    this.stopConnectionCheck()
    if (this.ws) {
      this.ws.close(1000, "Client disconnect")
      this.ws = null
    }
  }

  // Check if connected
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }
}