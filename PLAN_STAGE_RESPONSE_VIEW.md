# Plan: Stage pe click karke generated response dekhna (no backend call)

## Goal

User har stage par click karke us stage ka jo response generate hua hai woh dekh sake — **sirf local / agentState se, backend par koi call nahi.**

- **Initial Requirement:** Click → jo data submit kiya tha (description) dikhe
- **Clarification:** Click → jo questions + answers submit kiye woh dikhen
- **Concept Variants:** Click → jo concept variant select kiya tha woh clearly dikhe
- **Baaki stages:** Research, concepts, images, BOM — sab **agentState / page state** se, koi API/WebSocket call nahi

---

## No-backend guarantee

- `handleStageChange` ([app/page.tsx](app/page.tsx)) sirf `setCurrentStage(stageId)` + scroll karta hai — koi fetch/connect nahi
- Stage components mein mount par koi `fetch()` nahi hai
- Data source: **agentState** (WebSocket se pehle aa chuka) + **page state** (`userInput`, `selectedConceptIndex`)

---

## Per-stage: kya dikhega, data kahan se

| Stage | Click par kya dikhe | Data source | Abhi gap? |
|-------|---------------------|-------------|-----------|
| 1 – Initial Requirement | Jo description submit kiya | `agentState.user_input` ya `userInput` | Stage1 ko ye pass nahi – revisit par form empty |
| 2 – Clarification | Questions + answers | `agentState.clarification_questions`, `clarification_answers` | Nahi – already dikh raha |
| 3 – Deep Research | Research report | `agentState.research_report`, `researched_data` | Stage3 sirf loading dikhata hai |
| 4 – Concept Variants | Jo concept select kiya | `agentState.generated_concepts`, `selected_concept_index` + page `selectedConceptIndex` | Selected clearly + page se prop |
| 6, 7, 8 | Refinement / images / BOM | agentState + selectedConceptIndex | Nahi – already dikh raha |

---

## Implementation (step-by-step)

### Stage 1 – Initial Requirement: submitted data on revisit

- **Files:** [app/page.tsx](app/page.tsx), [components/stages/stage-1.tsx](components/stages/stage-1.tsx)
- Page: Stage1 ko prop pass karo — `initialRequirement={agentState?.user_input ?? userInput}`
- Stage1: Agar `initialRequirement` maujood hai to **revisit mode** — read-only card "Submitted requirement" + woh text. Warna existing editable form

### Stage 2 – Clarification

- **No change.** Already agentState se Q&A dikhata hai

### Stage 3 – Deep Research: report on revisit

- **File:** [components/stages/stage-3.tsx](components/stages/stage-3.tsx)
- Agar `agentState.research_report` hai (ya `generated_concepts?.length > 0`) to **completed mode**: read-only research report + optional sources. Warna loading UI

### Stage 4 – Concept Variants: selected variant dikhe

- **Files:** [app/page.tsx](app/page.tsx), [components/stages/stage-4.tsx](components/stages/stage-4.tsx)
- Page: Stage4 ko `selectedConceptIndex` pass karo (already Stage6/7 ko pass hai, Stage4 ko bhi add karo)
- Stage4: Revisit par "You selected: Concept X" + selected concept highlight. Selection: page `selectedConceptIndex` ya `agentState.selected_concept_index`

### Stages 6, 7, 8

- **No change.** Already agentState / selectedConceptIndex se data dikhate hain

---

## Summary table

| Item | Action | Backend call? |
|------|--------|----------------|
| Stage 1 | Pass initialRequirement; Stage1 revisit = read-only submitted text | No |
| Stage 2 | No change | No |
| Stage 3 | Revisit: show research_report + sources when present | No |
| Stage 4 | Pass selectedConceptIndex; show "You selected" + highlight | No |
| Stages 6–8 | No change | No |

---

## Data reference

- **agentState** ([lib/websocket-types.ts](lib/websocket-types.ts)): `user_input`, `clarification_questions`, `clarification_answers`, `research_report`, `researched_data`, `generated_concepts`, `selected_concept_index`, `concept_thumbnails`, `generated_images`, `bom_markdown`, `next_step_modules`
- **Page state** ([app/page.tsx](app/page.tsx)): `userInput` (Stage 1 submit par set), `selectedConceptIndex` (Stage 4 select par set)
