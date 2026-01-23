export interface OutgoingMessage {
  type: "action_start" | "user_clarification" | "action_response" | "ping"
  payload: any
}

export interface IncomingMessage {
  type: "state_sync" | "status_update" | "status_updated" | "thinking_step" | "thinking_substep" | "workflow_complete" | "error" | "pong"
  payload: any
  session_id?: string
}

export interface AgentState {
  session_id?: string
  workflow_type?: string
  user_input?: string
  waiting_for_user?: boolean
  pending_user_action?: string
  last_completed_stage?: string
  
  clarification_questions?: Array<{
    id: string
    question: string
    hint?: string
  }>
  
  research_report?: string
  researched_data?: {
    sources?: Array<{
      title: string
      description?: string
      year?: string
    }>
  }
  
  generated_concepts?: Array<{
    concept_id: number
    name: string
    architecture: string
    features: string[]
    cost: string
    pros: string
    cons: string
    thumbnail_url?: string
    icon?: string
  }>
  
  generated_images?: Array<{
    image_id: number
    title: string
    file_path: string
    brief_description?: string
    detailed_description?: string
  }>
  
  workflow_complete?: boolean
}

export interface ThinkingStep {
  step_id: string
  title: string
  status: string
  substeps?: Array<{
    substep_id: string
    description: string
    status: string
  }>
}

export interface SessionCreateRequest {
  workflow_type: string
  initial_state: {
    user_input: string
  } | null
}

export interface SessionCreateResponse {
  session_id: string
  workflow_type: string
  concept_state?: any
}