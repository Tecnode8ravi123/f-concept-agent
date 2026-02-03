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
  
  // Support both backend format (variant_id, objective, report_text) and frontend format (concept_id, name, architecture, etc.)
  generated_concepts?: Array<{
    // Backend format
    variant_id?: string  // "A", "B", "C"
    objective?: string
    report_text?: string
    source_keys_used?: any[]
    
    // Frontend format (for backward compatibility)
    concept_id?: number
    name?: string
    architecture?: string
    features?: string[]
    cost?: string
    pros?: string
    cons?: string
    thumbnail_url?: string
    icon?: string
  }>
  
  // Concept thumbnails from backend
  concept_thumbnails?: {
    concept_1?: string
    concept_2?: string
    concept_3?: string
  }
  
  // Backend workflow state
  start_at?: string  // "user_clarification", "report_structurer", "concept_generation", "concept_selection", etc.
  clarification_answers?: string
  required_input?: {
    clarification_answers?: string
    selected_concept_index?: string
    concept_feedback?: string
    [key: string]: any
  }
  next_action?: string
  meta_info?: {
    warning?: string
    [key: string]: any
  }
  
  generated_images?: Array<{
    image_id: number
    title: string
    file_path: string
    brief_description?: string
    detailed_description?: string
  }>
  
  workflow_complete?: boolean

  /** Bill of Materials - markdown content from backend */
  bom_markdown?: string

  /** Next step modules from backend (e.g. Simulation, BOM, CAD, etc.) */
  next_step_modules?: Array<{
    id: string
    name: string
    description: string
    icon: string
    action: string
  }>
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