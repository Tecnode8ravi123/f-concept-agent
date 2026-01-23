import type {
  WorkflowStage,
  ClarificationQuestion,
  RequirementDocument,
  ResearchSource,
  ConceptVariant,
  FinalConcept,
  NextStepModule,
} from "./types"

export const workflowStages: WorkflowStage[] = [
  { id: 1, name: "Initial Requirements", status: "completed", unlocked: true },
  { id: 2, name: "Clarification Questions", status: "in-progress", unlocked: true },
  { id: 3, name: "Requirements Document", status: "pending", unlocked: false },
  { id: 4, name: "Deep Research", status: "pending", unlocked: false },
  { id: 5, name: "Concept Variants", status: "pending", unlocked: false },
  { id: 6, name: "Refinement & Feedback", status: "pending", unlocked: false },
  { id: 7, name: "Final Concept", status: "pending", unlocked: false },
  { id: 8, name: "Next Steps Dashboard", status: "pending", unlocked: false },
]

export const clarificationQuestions: ClarificationQuestion[] = [
  {
    id: "q1",
    question: "Which FANUC robot series are you planning to install for this pick and place application?",
    answer: "",
    hint: "e.g., SR-series SCARA, M-1iA Delta, or LR Mate 200iD articulated robot",
  },
  {
    id: "q2",
    question: "What is the specific FANUC controller model associated with the machine?",
    answer: "",
    hint: "e.g., R-30iB Plus, R-30iB Compact Plus, or Mate Cabinet",
  },
  {
    id: "q3",
    question: "Are you seeking guidance on the physical mechanical installation, electrical wiring, or the software configuration and TP programming?",
    answer: "",
    hint: "e.g., Mechanical mounting specifications and bolt torque requirements",
  },
  {
    id: "q4",
    question: "Does the installation involve FANUC iRVision for part localization or visual tracking?",
    answer: "",
    hint: "e.g., 2D iRVision for pick-on-the-fly from a conveyor",
  },
  {
    id: "q5",
    question: "What are the payload and reach requirements for the specific pick and place task?",
    answer: "",
    hint: "e.g., 5kg payload with a 700mm reach",
  },
]

export const requirementDocument: RequirementDocument = {
  projectName: "Engineering Project System",
  generatedDate: "Jan 10, 2026",
  overview:
    "Design and development of a engineering project system targeting rural communities with limited electricity access. The system aims to provide clean, WHO-compliant drinking water using renewable energy sources.",
  technicalSpecs: [
    "Daily Output Capacity: 500-1000 liters",
    "Contamination Types: Bacterial, sediment, heavy metals",
    "Solar Irradiance: 5-6 kWh/m²/day average",
    "Budget Target: $2000-3000 per unit",
    "Maintenance: Low-skill maintenance capabilities",
  ],
  environmentalConditions: [
    "Temperature Range: -10°C to 50°C",
    "Humidity: Up to 95% relative humidity",
    "Outdoor installation with weather protection",
    "Dust and sand resistant design required",
  ],
  designConstraints: ["Must operate completely off-grid"],
}

export const researchSources: ResearchSource[] = [
  {
    type: "academic",
    title: "IEEE Journal of Solar Energy Systems - 2024",
    description:
      "Photovoltaic-powered reverse osmosis systems demonstrate 85% energy efficiency in tropical climates with proper panel orientation and battery storage integration. LiFePO4 batteries show superior thermal stability compared to traditional lithium-ion in high-temperature environments.",
  },
  {
    type: "patent",
    title: "WHO Water Quality Guidelines - 2023",
    description:
      "Multi-stage filtration combining UV sterilization and activated carbon achieves 99.9% pathogen removal while maintaining mineral content essential for human health. Recommended output quality: <1 NTU turbidity, <10 CFU/100ml E. coli count.",
  },
  {
    type: "patent",
    title: "Patent US1023456782 - Solar Thermal Hybrid System",
    description:
      "Novel solar-thermal hybrid engineering system utilizing evacuated tube collectors for simultaneous distillation and electricity generation, achieving 40% cost reduction compared to conventional PV-RO systems while maintaining comparable output quality.",
  },
  {
    type: "field-study",
    title: "Field Study - Rural India Deployment (2023)",
    description:
      "Analysis of 150 installations over 3 years reveals key failure modes: battery degradation (60% of failures), membrane fouling (25%), panel damage (15%). Critical recommendation: modular battery design with thermal management and pre-filtration stage to extend membrane life.",
  },
  {
    type: "cost-analysis",
    title: "Cost Analysis Study - World Bank 2024",
    description:
      "Comprehensive cost breakdown for off-grid water purification systems in sub-Saharan Africa. Capital costs: $2,200-3,500/unit. Operating costs: $150-300/year. Key cost drivers: battery replacement (40%), membrane replacement (30%), maintenance (30%).",
  },
]

export const conceptVariants: ConceptVariant[] = [
  {
    id: "concept-a",
    name: "PV-RO Hybrid",
    icon: "💎",
    architecture: "Solar PV → Battery → RO System",
    features: ["500W solar panels", "48V LiFePO4 battery", "Multi-stage RO filtration", "800L/day output"],
    cost: "$2,800/unit",
    pros: "High purity, proven tech",
    cons: "Higher cost",
  },
  {
    id: "concept-b",
    name: "Solar-Thermal",
    icon: "🔶",
    architecture: "Evacuated Tubes → Thermal Storage → Distillation",
    features: ["12 evacuated tube collectors", "500L thermal storage", "3-stage distillation", "600L/day output"],
    cost: "$2,200/unit",
    pros: "No electricity, lower cost",
    cons: "Lower output",
  },
  {
    id: "concept-c",
    name: "UV-Filtration",
    icon: "🔵",
    architecture: "PV → Battery → UV → Filtration",
    features: ["300W flexible panels", "AGM batteries", "UV-C sterilization", "1000L/day output"],
    cost: "$2,500/unit",
    pros: "High output, fast",
    cons: "More maintenance",
  },
]

export const finalConcept: FinalConcept = {
  name: "Engineering Project System",
  refinements: [
    "Increased solar array to 750W for 1000L/day output",
    "Upgraded to LiFePO4 battery chemistry (48V 250Ah)",
    "Added thermal management system (passive cooling)",
    "Implemented modular battery design for easy replacement",
  ],
  architecture: `[Solar Array 750W] → [MPPT Controller 60A] → [Battery 48V 250Ah LiFePO4]
                                                ↓
                [DC/AC Inverter] → [RO Pump] → [Pre-filter 5µm] → [RO Membrane TFC]
                                                ↓
                [Post Carbon Filter] → [Storage Tank 200L] → [Output]`,
  specifications: [
    {
      category: "Power System",
      items: [
        "Solar: 750W polycrystalline",
        "Battery: 48V 250Ah LiFePO4",
        "MPPT Controller: 60A",
        "Inverter: 1000W pure sine",
        "Thermal management: Passive cooling",
        "Operating temp: -10°C to 60°C",
      ],
    },
    {
      category: "Filtration System",
      items: [
        "Pre-filter: 5µm sediment",
        "RO Membrane: TFC 100GPD",
        "Post-filter: Carbon block",
        "Storage: 200L food-grade HDPE",
        "Output: 1000L/day (peak)",
        "Quality: WHO compliant",
      ],
    },
  ],
}

export const finalConceptDiagrams = [
  {
    id: "diagram-1",
    title: "System Architecture Diagram",
    description: "Complete system overview with component connections",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_0.png",
  },
  {
    id: "diagram-2",
    title: "Power Flow Diagram",
    description: "Solar power distribution and battery management",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_1.png",
  },
  {
    id: "diagram-3",
    title: "Water Treatment Process",
    description: "Multi-stage filtration and purification flow",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_2.png",
  },
  {
    id: "diagram-4",
    title: "Component Layout Schematic",
    description: "Physical arrangement and mounting specifications",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_3.png",
  },
  {
    id: "diagram-5",
    title: "Electrical Schematic",
    description: "Detailed wiring and electrical connections",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_4.png",
  },
  {
    id: "diagram-6",
    title: "Installation Guide Diagram",
    description: "Step-by-step installation and setup process",
    imageUrl: "/1e83f5f8-9ad7-4411-8249-9b58a7f6d349_image_5.png",
  },
]

export const nextStepModules: NextStepModule[] = [
  {
    id: "simulation",
    name: "Simulation & Analysis",
    description: "Run performance simulations, stress tests, and efficiency analysis",
    icon: "⚙️",
    action: "Start Simulation",
  },
  {
    id: "bom",
    name: "Bill of Materials",
    description: "Generate detailed component lists, suppliers, and cost breakdown",
    icon: "📋",
    action: "Generate BOM",
  },
  {
    id: "cad",
    name: "CAD Generation",
    description: "Create 3D models and technical drawings for manufacturing",
    icon: "📐",
    action: "Create CAD",
  },
  {
    id: "cost",
    name: "Cost Optimization",
    description: "Analyze costs, find alternatives, and optimize for budget",
    icon: "💰",
    action: "Optimize Costs",
  },
  {
    id: "manufacturing",
    name: "Manufacturing Plan",
    description: "Create assembly instructions and manufacturing workflows",
    icon: "🔧",
    action: "Generate Plan",
  },
  {
    id: "reports",
    name: "Project Reports",
    description: "Export comprehensive documentation and presentations",
    icon: "📊",
    action: "View Reports",
  },
]
