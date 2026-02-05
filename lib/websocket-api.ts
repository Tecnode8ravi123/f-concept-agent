import type {
  OutgoingMessage,
  IncomingMessage,
  AgentState,
  SessionCreateResponse,
} from "./websocket-types"
import { API_ENDPOINTS, WS_ENDPOINTS, WORKFLOW_TYPE } from "./config"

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
          console.log("[WebSocket] ✗ Disconnected")
          this.stopHeartbeat()
          this.stopConnectionCheck()
          this.onDisconnected?.()

          if (event.code !== 1000 && this.shouldReconnect && !this.isReconnecting) {
            this.attemptReconnect()
          }
        }
      } catch (error) {
        console.error("[WebSocket] ✗ Connection error:", error)
        reject(error)
      }
    })
  }

  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected()) {
        try {
          this.send({ type: "ping", payload: {} })
        } catch (error) {
          console.error("[WebSocket] ✗ Heartbeat failed:", error)
        }
      }
    }, 10000)
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  private startConnectionCheck() {
    this.stopConnectionCheck()
    this.connectionCheckInterval = setInterval(() => {
      const timeSinceLastMessage = Date.now() - this.lastMessageTime
      const maxIdleTime = 600000

      if (timeSinceLastMessage > maxIdleTime && this.isConnected()) {
        console.warn("[WebSocket] ⚠️ No messages for", Math.round(timeSinceLastMessage / 1000), "seconds")
      }
    }, 120000)
  }

  private stopConnectionCheck() {
    if (this.connectionCheckInterval) {
      clearInterval(this.connectionCheckInterval)
      this.connectionCheckInterval = null
    }
  }

  private handleMessage(data: string) {
    try {
      const message: IncomingMessage = JSON.parse(data)

      if (message.type !== 'pong') {
        console.log(`[WebSocket] ← ${message.type}`)
      }

      switch (message.type) {
        case "state_sync":
          if (
            message.payload.generated_concepts &&
            message.payload.generated_concepts.length >= 3 &&
            !this.conceptsReceivedAndAcknowledged
          ) {
            this.conceptsReceivedAndAcknowledged = true
            this.send({
              type: "action_start",
              payload: { session_id: this.sessionId },
            })
          }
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
          this.onWorkflowComplete?.(message.payload)
          break

        case "error":
          const errorMsg = message.payload?.message || message.payload?.error || "Unknown error"
          this.onError?.(errorMsg)
          break
      }
    } catch (error) {
      console.error("[WebSocket] ✗ Failed to parse message:", error)
    }
  }

  send(message: OutgoingMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.error("[WebSocket] ✗ Cannot send - not connected")
      this.onError?.("WebSocket not connected")
    }
  }

  startWorkflow(userInput: string) {
    const input = (userInput ?? "").trim()
    if (!input) {
      this.onError?.("Please enter a project description to start.")
      return
    }
    this.send({
      type: "action_start",
      payload: { user_input: input },
    })
  }

  submitClarificationAnswers(answersString: string) {
    if (!this.isConnected()) {
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }
    this.send({
      type: "action_start",
      payload: {
        clarification_answers: answersString,
        session_id: this.sessionId,
      },
    })
  }

  selectConceptWithFeedback(conceptIndex: number, feedback?: string) {
    if (!this.isConnected()) {
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }
    const conceptFeedback = (feedback != null && String(feedback).trim()) ? String(feedback).trim() : "NA"
    this.send({
      type: "action_start",
      payload: {
        selected_concept_index: conceptIndex,
        concept_feedback: conceptFeedback,
        session_id: this.sessionId,
      },
    })
  }

  submitImageFeedback(targetImageId: number, message: string) {
    if (!this.isConnected()) {
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }
    this.send({
      type: "action_start",
      payload: {
        target_image_id: targetImageId,
        message: message.trim() || "NA",
      },
    })
  }

  requestBomGeneration() {
    if (!this.isConnected()) {
      this.onError?.("WebSocket not connected. Please refresh the page.")
      return
    }
    this.send({
      type: "action_start",
      payload: {
        action: "generate_bom",
      },
    })
  }

  private attemptReconnect() {
    if (this.isReconnecting) return

    if (this.reconnectAttempts < this.maxReconnectAttempts && this.shouldReconnect) {
      this.isReconnecting = true
      this.reconnectAttempts++
      const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000)

      setTimeout(() => {
        if (this.shouldReconnect && !this.isConnected()) {
          this.connect()
            .then(() => {
              this.isReconnecting = false
              this.reconnectAttempts = 0
            })
            .catch(() => {
              this.isReconnecting = false
              if (this.reconnectAttempts < this.maxReconnectAttempts) {
                this.attemptReconnect()
              } else {
                this.onError?.("Connection lost after multiple attempts. Please refresh the page.")
              }
            })
        } else {
          this.isReconnecting = false
        }
      }, delay)
    }
  }

  disconnect() {
    this.shouldReconnect = false
    this.stopHeartbeat()
    this.stopConnectionCheck()
    if (this.ws) {
      this.ws.close(1000, "Client disconnect")
      this.ws = null
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }
}
