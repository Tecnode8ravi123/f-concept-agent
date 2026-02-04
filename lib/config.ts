// Deployed backend: https://concept-agent-api.tecnod8.me/docs
const DEPLOYED_API_URL = "https://concept-agent-api.tecnod8.me"

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || DEPLOYED_API_URL

export const WS_BASE_URL = (() => {
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL
  if (wsUrl) return wsUrl

  const apiUrl = API_BASE_URL
  if (apiUrl.startsWith('https://')) {
    return apiUrl.replace('https://', 'wss://')
  } else if (apiUrl.startsWith('http://')) {
    return apiUrl.replace('http://', 'ws://')
  }
  return "wss://concept-agent-api.tecnod8.me"
})()

export const WORKFLOW_TYPE =
  process.env.NEXT_PUBLIC_WORKFLOW_TYPE || "concept_agent"

export const API_ENDPOINTS = {
  SESSIONS: `${API_BASE_URL}/api/sessions/`,
  SESSION_BY_ID: (sessionId: string) => `${API_BASE_URL}/api/sessions/${sessionId}`,
  REQUIREMENTS_SUBMIT: `${API_BASE_URL}/api/requirements/submit`,
  CLARIFICATION_GENERATE: `${API_BASE_URL}/api/clarification/generate`,
  CLARIFICATION_SUBMIT: `${API_BASE_URL}/api/clarification/submit`,
  REQUIREMENTS_GENERATE: `${API_BASE_URL}/api/requirements/generate`,
  RESEARCH_PERFORM: `${API_BASE_URL}/api/research/perform`,
  CONCEPTS_GENERATE: `${API_BASE_URL}/api/concepts/generate`,
  CONCEPTS_REFINE: `${API_BASE_URL}/api/concepts/refine`,
  SIMULATION_RUN: `${API_BASE_URL}/api/simulation/run`,
  BOM_GENERATE: `${API_BASE_URL}/api/bom/generate`,
  CAD_GENERATE: `${API_BASE_URL}/api/cad/generate`,
  WORKFLOW_INITIALIZE: `${API_BASE_URL}/api/workflow/initialize`,
  WORKFLOW_STATE: (projectId: string) => `${API_BASE_URL}/api/workflow/${projectId}/state`,
  WORKFLOW_PROGRESS: (projectId: string) => `${API_BASE_URL}/api/workflow/${projectId}/progress`,
  STAGE_STATUS: (stageId: number) => `${API_BASE_URL}/api/workflow/stage/${stageId}/status`,
  STAGE_COMPLETE: (projectId: string, stageId: number) =>
    `${API_BASE_URL}/api/workflow/${projectId}/stage/${stageId}/complete`,
  THINKING_STEPS: (projectId: string, stageId: number) =>
    `${API_BASE_URL}/api/workflow/${projectId}/stage/${stageId}/thinking`,
  THINKING_STREAM: (projectId: string, stageId: number) =>
    `${API_BASE_URL}/api/workflow/${projectId}/stage/${stageId}/thinking/stream`,
  CONCEPT_DIAGRAMS: (projectId: string) => `${API_BASE_URL}/api/concepts/${projectId}/diagrams`,
  CONCEPT_UPDATE: (projectId: string) => `${API_BASE_URL}/api/concepts/${projectId}/update`,
  REQUIREMENTS_UPDATE: (projectId: string) => `${API_BASE_URL}/api/requirements/${projectId}/update`,
} as const

export const WS_ENDPOINTS = {
  SESSION: (sessionId: string) => `${WS_BASE_URL}/ws/${sessionId}`,
} as const

if (process.env.NODE_ENV === "development") {
  console.log("[Config] API Base URL:", API_BASE_URL)
  console.log("[Config] WebSocket Base URL:", WS_BASE_URL)
  console.log("[Config] Workflow Type:", WORKFLOW_TYPE)
}