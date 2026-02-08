export interface StageData {
    stage1?: Stage1Data
    stage2?: Stage2Data
    stage3?: Stage3Data
    stage4?: Stage4Data
    stage6?: Stage6Data
    stage7?: Stage7Data
    stage8?: Stage8Data
  }
  
  export interface Stage1Data {
    description: string
    uploadedFiles?: File[]
    timestamp: number
  }
  
  export interface Stage2Data {
    questions: Array<{
      id: string
      question: string
      hint?: string
    }>
    answers: Record<string, string>
    userInput: string
    timestamp: number
  }
  
  export interface Stage3Data {
    researchReport: string
    researchedData?: any
    status: string
    timestamp: number
  }
  
  export interface Stage4Data {
    concepts: any[]
    selectedIndex?: number
    timestamp: number
  }
  
  export interface Stage6Data {
    selectedConceptIndex: number
    selectedConcept: any
    feedback?: string
    timestamp: number
  }
  
  export interface Stage7Data {
    images: Array<{
      image_id: number
      title: string
      file_path: string
      brief_description?: string
      detailed_description?: string
    }>
    selectedImageId?: number
    imageFeedback?: string
    timestamp: number
  }
  
  export interface Stage8Data {
    bomMarkdown?: string
    nextStepModules?: any[]
    timestamp: number
  }