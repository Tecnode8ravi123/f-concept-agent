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
    initial_state: userInput?.trim() ? { user_input: userInput.trim() } : null,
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
  private maxReconnectAttempts = 10
  private reconnectDelay = 2000
  private shouldReconnect = true
  private heartbeatInterval: NodeJS.Timeout | null = null
  private lastMessageTime: number = Date.now()
  private connectionCheckInterval: NodeJS.Timeout | null = null
  private isReconnecting = false
  private conceptsReceivedAndAcknowledged = false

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
          this.reconnectAttempts = 0
          this.isReconnecting = false
          this.lastMessageTime = Date.now()
          this.startHeartbeat()
          this.startConnectionCheck()
          this.onConnected?.()
          resolve()
        }

        this.ws.onmessage = (event) => {
          this.lastMessageTime = Date.now()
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

          this.stopHeartbeat()
          this.stopConnectionCheck()
          this.onDisconnected?.()

          if (event.code !== 1000 && this.shouldReconnect && !this.isReconnecting) {
            console.log("[WebSocket] ⚠️ Connection lost - will auto-reconnect")
            this.attemptReconnect()
          } else if (event.code === 1000) {
            console.log("[WebSocket] ✓ Clean disconnect (manual)")
          }
        }
      } catch (error) {
        console.error("[WebSocket] ✗ Connection error:", error)
        reject(error)
      }
    })
  }

  // Start heartbeat
  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        console.log("[WebSocket] → Heartbeat ping")
        try {
          this.send({ type: "ping", payload: {} })
        } catch (error) {
          console.error("[WebSocket] ✗ Heartbeat failed:", error)
        }
      }
    }, 10000)
    console.log("[WebSocket] ✓ Heartbeat started (10s)")
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
      console.log("[WebSocket] Heartbeat stopped")
    }
  }

  private startConnectionCheck() {
    this.stopConnectionCheck()

    this.connectionCheckInterval = setInterval(() => {
      const timeSinceLastMessage = Date.now() - this.lastMessageTime
      const maxIdleTime = 600000

      if (timeSinceLastMessage > maxIdleTime && this.isConnected()) {
        console.warn("[WebSocket] ⚠️ No messages for", Math.round(timeSinceLastMessage / 1000), "seconds")
        console.warn("[WebSocket] This is normal during long backend processing")
      }
    }, 120000)
  }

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
      const timestamp = new Date().toISOString().split('T')[1].slice(0, 12)

      console.log(`[WebSocket] [${timestamp}] ← ${message.type}`)

      if (message.type !== 'pong') {
        console.log(`[WebSocket] Full message:`, JSON.stringify(message, null, 2))
      }

      if (message.type === 'state_sync') {
        console.log(`[WebSocket] State sync - last_completed_stage:`, message.payload.last_completed_stage)
        console.log(`[WebSocket] State sync - pending_user_action:`, message.payload.pending_user_action)
        console.log(`[WebSocket] State sync - waiting_for_user:`, message.payload.waiting_for_user)
        console.log(`[WebSocket] State sync - start_at:`, message.payload.start_at)
        console.log(`[WebSocket] State sync - generated_concepts:`, message.payload.generated_concepts?.length || 0)

        if (
          message.payload.generated_concepts &&
          message.payload.generated_concepts.length >= 3 &&
          !this.conceptsReceivedAndAcknowledged
        ) {
          console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
          console.log("[WebSocket] ✓ 3 Concepts received from backend!")
          console.log("[WebSocket] → AUTO-SENDING action_start to acknowledge")
          console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

          this.conceptsReceivedAndAcknowledged = true

          this.send({
            type: "action_start",
            payload: { session_id: this.sessionId },
          })

          console.log("[WebSocket] ✓ Auto-acknowledgment sent")
        }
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
          // ✅ FIX: Handle different error payload formats
          const errorMsg = message.payload?.message || message.payload?.error || JSON.stringify(message.payload) || "Unknown error"
          console.error("[WebSocket] ✗ Backend error:", errorMsg)
          this.onError?.(errorMsg)
          break

        case "pong":
          console.log("[WebSocket] ← Pong received")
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
      const timestamp = new Date().toISOString().split('T')[1].slice(0, 12)

      if (message.type !== 'ping') {
        console.log(`[WebSocket] [${timestamp}] → ${message.type}`)
        console.log(`[WebSocket] Full outgoing message:`, JSON.stringify(message, null, 2))
      }

      this.ws.send(JSON.stringify(message))
    } else {
      console.error("[WebSocket] ✗ Cannot send - not connected")
      console.error("[WebSocket] ReadyState:", this.ws?.readyState)
      this.onError?.("WebSocket not connected")
    }
  }

  // Start workflow with user input
  startWorkflow(userInput: string) {
    const input = (userInput ?? "").trim()
    if (!input) {
      console.error("[WebSocket] ✗ user_input is required and cannot be empty")
      this.onError?.("Please enter a project description to start.")
      return
    }
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Starting workflow")
    console.log("[WebSocket] User input:", input.substring(0, 50) + (input.length > 50 ? "..." : ""))
    console.log("[WebSocket] ══════════════════════════")
    this.send({
      type: "action_start",
      payload: { user_input: input },
    })
  }

  // ✅ FIXED: Submit clarification answers - ENABLE DEEP RESEARCH
  submitClarificationAnswers(answersString: string) {
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Submitting clarification")
    console.log("[WebSocket] Mode: ENABLE DEEP RESEARCH ✅")
    console.log("[WebSocket] Session ID:", this.sessionId)
    console.log("[WebSocket] ══════════════════════════")

    if (!this.isConnected()) {
      console.error("[WebSocket] ✗ Cannot submit - not connected")
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }

    try {
      // ✅ Send clarification_answers + session_id (backend expects session_id in payload)
      this.send({
        type: "action_start",
        payload: {
          clarification_answers: answersString,
          session_id: this.sessionId,
        },
      })

      console.log("[WebSocket] ✓ Clarification sent - Deep Research will begin")
    } catch (error) {
      console.error("[WebSocket] ✗ Send error:", error)
      this.onError?.("Failed to send clarification")
    }
  }

  /**
   * ✅ FIXED: Refinement (Stage 6) - Send concept index and feedback
   */
  selectConceptWithFeedback(conceptIndex: number, feedback?: string) {
    if (!this.isConnected()) {
      console.error("[WebSocket] ✗ Cannot submit - not connected")
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }

    const conceptFeedback = (feedback != null && String(feedback).trim()) ? String(feedback).trim() : "NA"

    // ✅ Payload: index, feedback, session_id (backend expects session_id for concept variant)
    const payload = {
      selected_concept_index: conceptIndex,
      concept_feedback: conceptFeedback,
      session_id: this.sessionId,
    }

    const message = { type: "action_start" as const, payload }

    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Refinement: action_start")
    console.log("[WebSocket] → Payload: index, feedback")
    console.log("[WebSocket] → Outgoing:", JSON.stringify(message, null, 2))
    console.log("[WebSocket] ══════════════════════════")

    try {
      this.send(message)
      console.log("[WebSocket] ✓ Refinement sent")
    } catch (error) {
      console.error("[WebSocket] ✗ Send error:", error)
      this.onError?.("Failed to send concept selection")
    }
  }

  // ✅ Submit image feedback - ALWAYS use action_start
  submitImageFeedback(targetImageId: number, message: string) {
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Submitting image feedback")
    console.log("[WebSocket] → Type: action_start")
    console.log("[WebSocket] Image ID:", targetImageId)
    console.log("[WebSocket] Message length:", message.length, "chars")
    console.log("[WebSocket] ══════════════════════════")

    if (!this.isConnected()) {
      console.error("[WebSocket] ✗ Cannot submit - not connected")
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }

    try {
      this.send({
        type: "action_start",
        payload: {
          target_image_id: targetImageId,
          message: message.trim() || "NA",
        },
      })

      console.log("[WebSocket] ✓ Image feedback sent")
    } catch (error) {
      console.error("[WebSocket] ✗ Send error:", error)
      this.onError?.("Failed to send image feedback")
    }
  }

  // ✅ Request BOM generation - uses action_start like all other actions
  requestBomGeneration() {
    console.log("[WebSocket] ══════════════════════════")
    console.log("[WebSocket] → Requesting BOM generation")
    console.log("[WebSocket] → Type: action_start")
    console.log("[WebSocket] ══════════════════════════")

    if (!this.isConnected()) {
      console.error("[WebSocket] ✗ Cannot submit - not connected")
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }

    try {
      this.send({
        type: "action_start",
        payload: {
          action: "generate_bom",
        },
      })

      console.log("[WebSocket] ✓ BOM generation request sent")
    } catch (error) {
      console.error("[WebSocket] ✗ Send error:", error)
      this.onError?.("Failed to request BOM generation")
    }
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

      const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000)

      console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
      console.log(`[WebSocket] ⟳ Reconnect ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
      console.log(`[WebSocket] Will retry in ${delay}ms`)
      console.log("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

      setTimeout(() => {
        if (this.shouldReconnect && !this.isConnected()) {
          console.log("[WebSocket] → Reconnecting now...")
          this.connect()
            .then(() => {
              console.log("[WebSocket] ✓ Reconnected successfully!")
              this.isReconnecting = false
              this.reconnectAttempts = 0
            })
            .catch((error) => {
              console.error("[WebSocket] ✗ Reconnection failed:", error)
              this.isReconnecting = false
              if (this.reconnectAttempts < this.maxReconnectAttempts && this.shouldReconnect) {
                this.attemptReconnect()
              } else {
                console.error("[WebSocket] ✗ Max reconnection attempts reached")
                this.onError?.("Connection lost after multiple attempts. Please refresh the page.")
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
      console.error("[WebSocket] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
      this.isReconnecting = false
      this.onError?.("Connection lost after multiple attempts. Please refresh the page.")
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