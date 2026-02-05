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

export interface GeneratedImage {
  url: string
  prompt: string
  concept_index?: number
  timestamp: string
  format?: string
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
  generated_images?: GeneratedImage[]
  
  // Stage 8 - Next Steps
  bom_markdown?: {
    bom_markdown: string
  }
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
