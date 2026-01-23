from typing import TypedDict, Optional, List, Dict, Any
from enum import Enum
from datetime import datetime
from operator import add
from typing import Annotated

class WorkflowStage(str, Enum):
    START = "start"
    REQUIREMENT_ANALYSIS = "requirement_analysis"
    USER_CLARIFICATION = "user_clarification"
    REQUIREMENT_FINALIZATION ="requirement_finalization"
    DEEP_RESEARCH = "deep_research"
    REPORT_STRUCTURER = "report_structurer"
    CONCEPT_GENERATION = "concept_generation"
    CONCEPT_THUMBNAIL = "concept_thumbnail"
    CONCEPT_SELECTION = "concept_selection"
    CONCEPT_REFINEMENT = "concept_refinement"
    IMAGE_PROMPT_GENERATION = "image_prompt_generation"
    IMAGE_FEEDBACK = "image_feedback"
    IMAGE_GENERATION = "image_generation"
    SIMULATION = "simulation"
    BOM = "bom"
    DONE = "done"

class ImageGenPrompt(TypedDict, total=False):
    prompt_id: int
    title: str
    prompt: str
    brief_description: str
    detailed_description: str

class GeneratedImage(TypedDict, total=False):
    image_id: int
    prompt_id: int
    title: str
    file_path: str
    past_iteration_paths: List[str]
    brief_description: str
    detailed_description: str
    updated_at: datetime

class ImageFeedback(TypedDict, total=False):
    feedback_id: int
    target_image_id: int
    message: str
    created_at: datetime


class AgentState(TypedDict, total=False):
    # ---- Session Management ----
    session_id: str
    user_id: Optional[str]
    start_at: WorkflowStage
    last_completed_stage: WorkflowStage
    created_at: datetime
    updated_at: datetime
    
    # ---- User Input ----
    user_input: str
    
    # ---- Clarification ----
    clarification_questions: Optional[List[Dict[str, Any]]]
    clarification_answers:Optional[str]
    clarified_query: Optional[str]
    
    # ---- Research ----
    research_report: Optional[str] #raw
    researched_data: Optional[Dict[str, Any]]
    
    # ---- Concept Generation ----
    generated_concepts: Annotated[
    List[Dict[str, Any]],
    add
]
    concept_thumbnails: Dict[str,Any]
    
    # ---- Concept Selection ----
    selected_concept_index: Optional[int]
    concept_feedback: Optional[str]
    refined_concept: Optional[Dict[str, Any]] #If feedback then refine it or direct selected concept

    # ---- Image Generation ----
    image_gen_prompts: Optional[List[ImageGenPrompt]]

    generated_images: Annotated[
    List[GeneratedImage],
    add
    ]
    
    need_image_feedback: bool

    # ---- Image Feedback ----
    image_feedbacks: Annotated[
        List[ImageFeedback],
        add
    ]
    
    # ---- Control ----
    waiting_for_user: bool
    pending_user_action: Optional[WorkflowStage]
    required_input: Optional[Any]
    next_action: Optional[WorkflowStage]
    
    # ---- Meta Info ----
    meta_info: Dict[str, Any]
