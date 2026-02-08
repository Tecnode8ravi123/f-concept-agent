export interface WorkflowStage {
  id: number
  name: string
  status: "completed" | "in-progress" | "pending"
  unlocked: boolean
}

export interface InitialRequirement {
  description: string
  supportingDocuments?: File[]
}

export interface ClarificationQuestion {
  id: string
  question: string
  answer?: string
  hint?: string
}

export interface RequirementDocument {
  projectName: string
  generatedDate: string
  overview: string
  technicalSpecs: string[]
  environmentalConditions: string[]
  designConstraints: string[]
}

export interface ResearchSource {
  type: "academic" | "patent" | "field-study" | "cost-analysis"
  title: string
  year?: string
  description: string
}

export interface ConceptVariant {
  id: string
  name: string
  icon: string
  architecture: string
  features: string[]
  cost: string
  pros: string
  cons: string
}

export interface FinalConcept {
  name: string
  refinements: string[]
  architecture: string
  specifications: {
    category: string
    items: string[]
  }[]
  diagrams?: DiagramImage[]
}

export interface DiagramImage {
  id: string
  title: string
  imageUrl: string
  description?: string
  prompt_id?: number
}

export interface NextStepModule {
  id: string
  name: string
  description: string
  icon: string
  action: string
}

export interface WorkflowState {
  projectId: string
  currentStage: number
  availableStages: number[]
  completedStages: number[]
  stages: WorkflowStage[]
  progress: number
}

export interface StageCompletionResponse {
  success: boolean
  nextStage: number | null
  updatedStages: WorkflowStage[]
  message?: string
}

export interface ThinkingSubstep {
  id: string
  description: string
  status: "pending" | "in-progress" | "completed"
  startTime?: number
  completedTime?: number
}

export interface ThinkingStep {
  id: string
  title: string
  status: "pending" | "in-progress" | "completed"
  substeps: ThinkingSubstep[]
  expanded: boolean
  startTime?: number
  completedTime?: number
}

export interface ThinkingProcess {
  stageId: number
  stageName: string
  steps: ThinkingStep[]
  currentStepIndex: number
  overallProgress: number
}
