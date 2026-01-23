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
    
class AgentState(TypedDict, total=False):
    # ---- Session Management ----
    session_id: str
    user_id: Optional[str]
    start_at: WorkflowStage
    last_completed_stage: WorkflowStage
    # stage: WorkflowStage
    created_at: datetime
    updated_at: datetime
    
    user_input: str
    
    clarification_questions: Optional[List[Dict[str, Any]]]
    clarification_answers:Optional[str]
    clarified_query: Optional[str]
    
    research_report: Optional[str] #raw
    researched_data: Optional[Dict[str, Any]]
    
    # ---- Concept Generation ----
    generated_concepts: Annotated[
    List[Dict[str, Any]],
    add
]
    concept_thumbnails: Dict[str,Any]
    
    selected_concept_index: Optional[int]
    # selected_concept: Optional[Dict[str, Any]]
    concept_feedback: Optional[str]
    refined_concept:Optional[Dict[str, Any]] #If feedback then refine it or direct selected concept

    #Image
    
    image_gen_prompts: Optional[List[Dict[str, Any]]]

    # take refined concept give to llm ask to generate detailed prompt to generate technical engineering images
    # agent will deicde how mnay images to be generated (upper cap to be 6)
    # (save image with session id marked name )

    # image_gen_prompts: List[Dict[str, Any]] (must inlcude fields like title, detailed description, brief description)
    """
        image_gen_prompts = [
            {
                "prompt_id": int,
                "title": str,
                "prompt": str,
                "brief_description": str,
                "detailed_description": str,
            },
            ...
        ]
    """


    # generated images using each prompt from List and store its structurally 
 #(add list of image path field, image_id) (unique id field like index 0,1,2,3,4)
    generated_images: Annotated[
    List[Dict[str, Any]],
    add
    ]
    """
        generated_images = [
            {   
                "image_id": int,
                "prompt_id": int,
                "title": str,
                "file_path": str,
                "past_iteration_paths": List[str],
                "brief_description": str,
                "detailed_description": str,
                "updated_at": datetime,
            },
            ...
        ]
    """
    
    need_image_feedback: bool
    # image_feedbacks (infinite times) (feedback_id, target_image_id, message) List[Dict[str,Any]]
    """
        image_feedbacks = [
            {
                "feedback_id": int,
                "target_image_id": int,
                "message": str,
                "created_at": datetime,
            },
            ...
        ]
    """
    image_feedbacks:Annotated[
        List[Dict[str,Any]],
        add
    ]
    
    # workflow after feedback - when an new feedbakc is recieved we will take a image patha and other metadata from generated image data structure using target_image_id field    
    # we will pass the image file adn mettadata and the feedback message to nano banana to generate the refine image


    # # ---- BOM ----
    # bom_data: Optional[Dict[str, Any]]
    # bom_feedback: Optional[str]
    # bom_feedback_count: int

    # # ---- Artifacts & Events ----
    # artifacts: Dict[str, Any]
    # events: List[Dict[str, Any]]

    # # ---- Error Handling ----
    # errors: List[Dict[str, str]]
    # retry_count: int

    # ---- Conversation ----
    # conversation_history: List[Dict[str, str]]
    meta_info: Dict[str, Any]

    # ---- Control ----
    waiting_for_user: bool
    pending_user_action: Optional[str]
