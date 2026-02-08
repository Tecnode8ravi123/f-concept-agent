// ============================================================================
// UPDATED websocket-types.ts
// Added ImageFeedback and ImageGenPrompt types
// ============================================================================

export interface ClarificationQuestion {
  question: string
  hint?: string
}

export interface Concept {
  name: string
  description: string
  benefits: string[]
  technicalStack?: string[]
  complexity?: string
  estimated_time?: string
  index?: number
  selectedAsTemplate?: boolean
  isTemplate?: boolean
}

export interface FeedbackIteration {
  iteration_number: number
  feedback: string
  timestamp: string
  changes_applied?: string[]
}

// ✅ NEW: Image Generation Prompt Type
export interface ImageGenPrompt {
  prompt_id: number
  title: string
  prompt: string
  brief_description: string
  detailed_description: string
}

/**
 * Backend sends this in state_sync.payload.generated_images after image feedback.
 * Matches Python: class GeneratedImage(TypedDict, total=False)
 */
export interface GeneratedImage {
  image_id: number
  prompt_id?: number
  title?: string
  file_path?: string
  past_iteration_paths?: string[]
  brief_description?: string
  detailed_description?: string
  updated_at?: string
}

/**
 * We send this when user submits image feedback (regenerate).
 * Matches Python: class ImageFeedback(TypedDict, total=False)
 */
export interface ImageFeedback {
  feedback_id: number
  target_image_id: number
  message: string
  created_at: string
}

export interface NextStepModule {
  module_name: string
  description: string
  tasks: string[]
  priority: string
  estimated_duration?: string
}

export interface AgentState {
  start_at?: string
  last_completed_stage?: number
  pending_user_action?: string
  
  // Stage 1 inputs
  requirements_description?: string
  requirements_files?: string[]
  
  // Stage 2 - Clarification
  clarification_questions?: ClarificationQuestion[]
  clarification_answers?: Record<string, string>
  
  // Stage 3 - Research
  research_report?: string
  research_sources?: string[]
  
  // Stage 4 - Concepts
  generated_concepts?: Concept[]
  
  // Stage 5 - Selection
  selected_concept_index?: number
  selected_concept?: Concept
  
  // Stage 6 - Refinement
  feedback_iterations?: FeedbackIteration[]
  current_concept_refinement?: Concept
  
  // Stage 7 - Images
  // ✅ UPDATED: Added image generation related fields
  image_gen_prompts?: ImageGenPrompt[]           // NEW
  generated_images?: GeneratedImage[]
  need_image_feedback?: boolean                   // NEW
  image_feedbacks?: ImageFeedback[]              // NEW
  
  // Stage 8 - Next Steps (backend sends string)
  bom_markdown?: string
  next_step_modules?: NextStepModule[]
  completion_summary?: string
  
  // Connection state
  is_connected?: boolean
}

export interface WebSocketMessage {
  type: string
  data: any
  stage?: number
  timestamp?: string
}

// ✅ NEW: WebSocket message types
export interface OutgoingMessage {
  type: string
  payload: any
}

export interface IncomingMessage {
  type: string
  payload: any
}

export interface SessionCreateResponse {
  session_id: string
  workflow_type?: string
  status?: string
}

export interface ThinkingStep {
  id: string
  title: string
  status: string
  substeps?: Array<{
    id: string
    description: string
    status: string
  }>
}