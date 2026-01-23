import { API_ENDPOINTS } from "./config"

// Stage 1: Initial Requirements Submission
export async function submitInitialRequirement(requirement: string, files?: File[]) {
  try {
    const formData = new FormData()
    formData.append("requirement", requirement)

    if (files) {
      files.forEach((file) => formData.append("files", file))
    }

    const response = await fetch(API_ENDPOINTS.REQUIREMENTS_SUBMIT, {
      method: "POST",
      body: formData,
    })

    if (!response.ok) throw new Error("Failed to submit requirement")

    return await response.json()
  } catch (error) {
    console.error("[v0] Error submitting requirement:", error)
    throw error
  }
}

// Stage 2: Generate Clarification Questions
export async function generateClarificationQuestions(requirement: string) {
  try {
    const response = await fetch(API_ENDPOINTS.CLARIFICATION_GENERATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirement }),
    })

    if (!response.ok) throw new Error("Failed to generate questions")

    const data = await response.json()
    // Expected format: { questions: Array<{ id, question, answer }> }
    return data.questions
  } catch (error) {
    console.error("[v0] Error generating questions:", error)
    throw error
  }
}

// Stage 2: Submit Clarification Answers
export async function submitClarificationAnswers(answers: Record<string, string>) {
  try {
    const response = await fetch(API_ENDPOINTS.CLARIFICATION_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    })

    if (!response.ok) throw new Error("Failed to submit answers")

    return await response.json()
  } catch (error) {
    console.error("[v0] Error submitting answers:", error)
    throw error
  }
}

// Stage 3: Generate Requirements Document
export async function generateRequirementDocument(requirement: string, answers: Record<string, string>) {
  try {
    const response = await fetch(API_ENDPOINTS.REQUIREMENTS_GENERATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirement, answers }),
    })

    if (!response.ok) throw new Error("Failed to generate requirements document")

    const data = await response.json()
    // Expected format: { projectName, overview, technicalSpecs, environmentalConditions, designConstraints }
    return data
  } catch (error) {
    console.error("[v0] Error generating requirements:", error)
    throw error
  }
}

export async function updateRequirementsDocument(projectId: string, documentData: any) {
  try {
    const response = await fetch(API_ENDPOINTS.REQUIREMENTS_UPDATE(projectId), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(documentData),
    })

    if (!response.ok) throw new Error("Failed to update requirements document")

    const data = await response.json()
    return data
  } catch (error) {
    console.error("[v0] Error updating requirements document:", error)
    // In development, return success even without backend
    return { success: true, message: "Document updated (mock)" }
  }
}

// Stage 4: Perform Deep Research
export async function performDeepResearch(requirements: any) {
  try {
    const response = await fetch(API_ENDPOINTS.RESEARCH_PERFORM, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirements }),
    })

    if (!response.ok) throw new Error("Failed to perform research")

    const data = await response.json()
    // Expected format: { sources: Array<{ type, title, description }>, progress: number }
    return data.sources
  } catch (error) {
    console.error("[v0] Error performing research:", error)
    throw error
  }
}

// Stage 5: Generate Concept Variants
export async function generateConceptVariants(requirements: any, research: any) {
  try {
    const response = await fetch(API_ENDPOINTS.CONCEPTS_GENERATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requirements, research }),
    })

    if (!response.ok) throw new Error("Failed to generate concepts")

    const data = await response.json()
    // Expected format: { variants: Array<{ id, name, architecture, features, cost, pros, cons }> }
    return data.variants
  } catch (error) {
    console.error("[v0] Error generating concepts:", error)
    throw error
  }
}

// Stage 6: Refine Selected Concept
export async function refineConcept(conceptId: string, feedback: string, priority: string) {
  try {
    const response = await fetch(API_ENDPOINTS.CONCEPTS_REFINE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conceptId, feedback, priority }),
    })

    if (!response.ok) throw new Error("Failed to refine concept")

    const data = await response.json()
    // Expected format: { refinedConcept: { name, refinements, architecture, specifications } }
    return data.refinedConcept
  } catch (error) {
    console.error("[v0] Error refining concept:", error)
    throw error
  }
}

// Stage 8: Run Simulation
export async function runSimulation(concept: any, parameters: any) {
  try {
    const response = await fetch(API_ENDPOINTS.SIMULATION_RUN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concept, parameters }),
    })

    if (!response.ok) throw new Error("Failed to run simulation")

    const data = await response.json()
    return data.results
  } catch (error) {
    console.error("[v0] Error running simulation:", error)
    throw error
  }
}

// Stage 8: Generate BOM
export async function generateBOM(concept: any) {
  try {
    const response = await fetch(API_ENDPOINTS.BOM_GENERATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concept }),
    })

    if (!response.ok) throw new Error("Failed to generate BOM")

    const data = await response.json()
    return data.bom
  } catch (error) {
    console.error("[v0] Error generating BOM:", error)
    throw error
  }
}

// Stage 8: Generate CAD Files
export async function generateCAD(concept: any) {
  try {
    const response = await fetch(API_ENDPOINTS.CAD_GENERATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ concept }),
    })

    if (!response.ok) throw new Error("Failed to generate CAD")

    const data = await response.json()
    return data.cadFiles
  } catch (error) {
    console.error("[v0] Error generating CAD:", error)
    throw error
  }
}

export async function updateFinalConcept(projectId: string, conceptData: any) {
  try {
    const response = await fetch(API_ENDPOINTS.CONCEPT_UPDATE(projectId), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(conceptData),
    })

    if (!response.ok) throw new Error("Failed to update final concept")

    const data = await response.json()
    return data
  } catch (error) {
    console.error("[v0] Error updating final concept:", error)
    // In development, return success even without backend
    return { success: true, message: "Concept updated (mock)" }
  }
}

// Utility: Check stage completion status from backend
export async function getStageStatus(stageId: number) {
  try {
    const response = await fetch(API_ENDPOINTS.STAGE_STATUS(stageId))

    if (!response.ok) throw new Error("Failed to get stage status")

    const data = await response.json()
    // Expected format: { stageId, status: 'pending' | 'in-progress' | 'completed', unlocked: boolean }
    return data
  } catch (error) {
    console.error("[v0] Error getting stage status:", error)
    throw error
  }
}

// Utility: Get workflow state
export async function getWorkflowState(projectId: string) {
  try {
    const response = await fetch(API_ENDPOINTS.WORKFLOW_STATE(projectId))

    if (!response.ok) throw new Error("Failed to get workflow state")

    const data = await response.json()
    // Expected format: { currentStage, stages: Array<WorkflowStage>, projectData: {...} }
    return data
  } catch (error) {
    // Fallback to mock data - only Stage 1 unlocked initially
    return {
      projectId: `project-${Date.now()}`,
      stages: [{ id: 1, name: "Initial Requirements", status: "in-progress", unlocked: true }],
      currentStage: 1,
      progress: 0,
    }
  }
}

// Workflow Initialization and Stage Progression APIs
export async function initializeWorkflow(projectName?: string) {
  try {
    const response = await fetch(API_ENDPOINTS.WORKFLOW_INITIALIZE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectName }),
    })

    if (!response.ok) throw new Error("Failed to initialize workflow")

    const data = await response.json()
    // Backend returns: { projectId, stages: [...], currentStage, progress }
    return data
  } catch (error) {
    // Fallback to mock data - only Stage 1 unlocked initially
    return {
      projectId: `project-${Date.now()}`,
      stages: [{ id: 1, name: "Initial Requirements", status: "in-progress", unlocked: true }],
      currentStage: 1,
      progress: 0,
    }
  }
}

export async function completeStage(projectId: string, stageId: number, stageData: any) {
  try {
    const response = await fetch(API_ENDPOINTS.STAGE_COMPLETE(projectId, stageId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stageData }),
    })

    if (!response.ok) throw new Error("Failed to complete stage")

    const data = await response.json()
    // Backend returns: { success, nextStage, updatedStages: [...], progress }
    return data
  } catch (error) {
    // Return null to signal frontend to use local mock progression
    return null
  }
}

// Utility: Get workflow progress
export async function getWorkflowProgress(projectId: string) {
  try {
    const response = await fetch(API_ENDPOINTS.WORKFLOW_PROGRESS(projectId))

    if (!response.ok) throw new Error("Failed to get workflow progress")

    const data = await response.json()
    // Expected format: { progress: number, currentStage, completedStages, totalStages }
    return data
  } catch (error) {
    console.error("[v0] Error getting workflow progress:", error)
    throw error
  }
}

// Utility: Get workflow progress
export async function getFinalConceptDiagrams(projectId: string) {
  try {
    const response = await fetch(API_ENDPOINTS.CONCEPT_DIAGRAMS(projectId))

    if (!response.ok) throw new Error("Failed to fetch diagrams")

    const data = await response.json()
    // Expected backend format: { diagrams: Array<{ id, title, imageUrl, description }> }
    return data.diagrams
  } catch (error) {
    // Import and return mock data as fallback
    const { finalConceptDiagrams } = await import("./mock-data")
    return finalConceptDiagrams
  }
}

interface ThinkingProcess {
  stageId: number
  stageName: string
  steps: ThinkingStep[]
  currentStepIndex: number
  overallProgress: number
}

interface ThinkingStep {
  id: string
  title: string
  status: string
  expanded: boolean
  substeps: { id: string; description: string; status: string }[]
}

export async function getThinkingSteps(projectId: string, stageId: number): Promise<ThinkingProcess> {
  try {
    const response = await fetch(API_ENDPOINTS.THINKING_STEPS(projectId, stageId))

    if (!response.ok) throw new Error("Failed to fetch thinking steps")

    const data = await response.json()
    // Expected format: { stageId, stageName, steps: Array<ThinkingStep> }
    return data
  } catch (error) {
    // Return empty - backend will stream steps via SSE
    return null
  }
}
