import {
  NEXORA_EMPLOYEES,
  NEXORA_LEARNING_CATALOG,
  NEXORA_LEARNING_HISTORY,
  NEXORA_PROJECT_CONTRIBUTIONS,
  NEXORA_SKILL_GAP_ORG,
  NEXORA_SKILL_TAXONOMY,
  NEXORA_SURVEYS,
  NEXORA_TRANSFERABLE_SKILLS,
  TEAM_COHORT,
  type CareerQuest,
  type EmployeeProfile,
  type QuestMilestone,
  type Skill,
} from "./skillverse-data";

/* ============================================================================
 * 1. SKILL ADJACENCY MASTER & RELATIONSHIPS (PHASE 1)
 * ============================================================================ */

export type AdjacencyDomain = "Technology" | "Human Resources" | "Business";
export type TransitionDifficulty = "Low" | "Moderate" | "High";
export type IndustryRelevance = "Critical" | "High" | "Rising" | "Stable";
export type FeasibilityTier =
  "Very High Feasibility" | "High Feasibility" | "Moderate Feasibility" | "Low Feasibility";
export type ConfidenceLevel = "High" | "Medium" | "Low";
export type InterestStatus = "interested" | "declined" | "unknown";

export interface SkillAdjacencyRelation {
  id: string;
  sourceSkill: string;
  targetSkill: string;
  category: AdjacencyDomain;
  /** 0–100 model-estimated conceptual overlap (never assumed solely from category). */
  adjacencyScore: number;
  commonFoundationalKnowledge: string[];
  transferableConcepts: string[];
  sharedTools: string[];
  similarCompetencies: string[];
  newConceptsToLearn: string[];
  additionalCertifications: string[];
  expectedLearningHours: number;
  expectedWeeks: number;
  difficulty: TransitionDifficulty;
  industryRelevance: IndustryRelevance;
  rationale: string;
  dataTag: "Nexora Dataset" | "DEMO DATA" | "Admin Custom";
}

export interface TransitionInvitation {
  id: string;
  employeeId: string;
  employeeName: string;
  sourceSkill: string;
  targetSkill: string;
  sentBy: "HR Admin" | "Manager";
  sentDate: string;
  message: string;
  suggestedCertification?: string;
  suggestedMentor?: string;
  status: "sent" | "interested" | "declined" | "quest_started" | "completed";
}

export interface TransitionOutcomeRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  sourceSkill: string;
  targetSkill: string;
  completedDate: string;
  assessmentScore: number;
  weeksTaken: number;
  validatedLevel: number;
  source: "Historical (DEMO DATA)" | "Live Quest Validation";
}

export interface IndustrySkillTrend {
  id: string;
  skill: string;
  domain: AdjacencyDomain;
  jobFamily: string;
  geography: "Global" | "India" | "North America & Europe";
  trendDirection: "Emerging" | "Rapid Growth" | "Steady Growth" | "Declining";
  demandGrowthYoY: number;
  replacingOrEvolvingFrom: string[];
  emergingRoles: string[];
  certifications: string[];
  sourceName: string;
  sourceDate: string;
  evidenceType: "Verified Public Report" | "Model Interpretation (DEMO DATA)";
  summary: string;
}

export interface IndustrySource {
  id: string;
  name: string;
  organisation: string;
  publishedDate: string;
  geography: string;
  url: string;
  evidenceType: "Verified Public Report" | "Admin Uploaded Evidence";
  coverage: string;
}

export interface PeerOrgProfile {
  id: string;
  organisation: string;
  industry: string;
  geography: string;
  skillsRecruiting: string[];
  emergingRoles: string[];
  techInvestments: string[];
  publicReskillingInitiatives: string;
  sourceCitation: string;
  sourceDate: string;
}

export interface IndustryEvolutionChain {
  id: string;
  title: string;
  domain: AdjacencyDomain;
  summary: string;
  evidenceSource: string;
  stages: {
    skill: string;
    era: string;
    relevance: IndustryRelevance;
    difficultyFromPrev: TransitionDifficulty | "Baseline";
    transferableCompetencies: string[];
    requiredLearning: string;
    relevantRoles: string[];
  }[];
}

/* ---------------- Curated Cross-Domain Adjacency Master ---------------- */

const CURATED_ADJACENCIES: SkillAdjacencyRelation[] = [
  // TECHNOLOGY
  {
    id: "adj-tech-aws-azure",
    sourceSkill: "AWS",
    targetSkill: "Microsoft Azure",
    category: "Technology",
    adjacencyScore: 86,
    commonFoundationalKnowledge: [
      "Cloud computing architecture (IaaS / PaaS / SaaS)",
      "Virtual networking, CIDR subnets, DNS & load balancing",
      "Identity & access management (IAM / RBAC) principles",
      "High availability, disaster recovery & cloud cost governance",
    ],
    transferableConcepts: [
      "VPC → Azure Virtual Network (VNet)",
      "EC2 / EKS → Azure VMs / AKS",
      "S3 / RDS → Blob Storage / Azure SQL",
      "IAM Policies → Microsoft Entra ID & Azure RBAC",
    ],
    sharedTools: ["Terraform", "Docker", "Kubernetes", "GitHub Actions", "Prometheus"],
    similarCompetencies: [
      "Cloud Architecture",
      "Infrastructure Automation",
      "Reliability Engineering",
    ],
    newConceptsToLearn: [
      "Azure Resource Manager (ARM) & Bicep templates",
      "Microsoft Entra ID (Azure AD) tenant & subscription hierarchy",
      "Azure Monitor, Log Analytics & Defender for Cloud",
      "Azure Front Door, Application Gateway & Managed Identities",
    ],
    additionalCertifications: [
      "AZ-104: Azure Administrator Associate",
      "AZ-305: Azure Solutions Architect",
    ],
    expectedLearningHours: 42,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "Cloud architecture patterns translate directly; primary delta is Azure resource hierarchy, Entra ID, and native PaaS tooling.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-aws-gcp",
    sourceSkill: "AWS",
    targetSkill: "Google Cloud Platform (GCP)",
    category: "Technology",
    adjacencyScore: 84,
    commonFoundationalKnowledge: [
      "Distributed cloud architecture and container orchestration",
      "Network peering, firewall rules, and private ingress",
      "Serverless compute and managed relational/NoSQL databases",
    ],
    transferableConcepts: [
      "EKS → Google Kubernetes Engine (GKE)",
      "S3 → Cloud Storage",
      "Lambda → Cloud Run / Cloud Functions",
      "CloudWatch → Cloud Monitoring & Logging",
    ],
    sharedTools: ["Terraform", "Kubernetes", "Docker", "OpenTelemetry"],
    similarCompetencies: ["Cloud Architecture", "DevOps Automation"],
    newConceptsToLearn: [
      "GCP global VPC model & project/folder hierarchy",
      "BigQuery, Vertex AI & Cloud Spanner architectures",
      "Workload Identity Federation & IAM service accounts",
    ],
    additionalCertifications: [
      "Google Cloud Associate Cloud Engineer",
      "Professional Cloud Architect",
    ],
    expectedLearningHours: 46,
    expectedWeeks: 7,
    difficulty: "Low",
    industryRelevance: "High",
    rationale:
      "Core cloud patterns map cleanly; GCP's global VPC and BigQuery/Vertex AI ecosystems form the primary learning delta.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-azure-aws",
    sourceSkill: "Microsoft Azure",
    targetSkill: "AWS",
    category: "Technology",
    adjacencyScore: 86,
    commonFoundationalKnowledge: [
      "Enterprise cloud landing zones and multi-region failover",
      "Identity federation, network security groups, and encryption",
    ],
    transferableConcepts: [
      "Azure VNet → AWS VPC",
      "AKS → Amazon EKS",
      "Azure Functions → AWS Lambda",
      "Key Vault → AWS KMS & Secrets Manager",
    ],
    sharedTools: ["Terraform", "Kubernetes", "GitHub Actions", "Datadog"],
    similarCompetencies: ["Cloud Architecture", "Cloud Operations"],
    newConceptsToLearn: [
      "AWS IAM JSON policies, STS assume-role & Organizations SCPs",
      "CloudFormation / CDK & VPC Transit Gateway patterns",
      "ECS/Fargate, DynamoDB & AWS Well-Architected Framework",
    ],
    additionalCertifications: ["AWS Certified Solutions Architect – Associate"],
    expectedLearningHours: 42,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "Strong symmetric cloud transferability; focus shifts to AWS IAM policy evaluation and VPC/account boundaries.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-gcp-azure",
    sourceSkill: "Google Cloud Platform (GCP)",
    targetSkill: "Microsoft Azure",
    category: "Technology",
    adjacencyScore: 82,
    commonFoundationalKnowledge: [
      "Multi-cloud networking, IAM, Kubernetes and IaC patterns",
      "Managed data & serverless application patterns",
    ],
    transferableConcepts: [
      "GKE → AKS",
      "Cloud Run → Azure Container Apps",
      "GCP Projects → Azure Subscriptions & Resource Groups",
    ],
    sharedTools: ["Terraform", "Kubernetes", "Docker", "Helm"],
    similarCompetencies: ["Cloud Architecture", "Infrastructure Engineering"],
    newConceptsToLearn: [
      "Entra ID governance, Azure Policy & Management Groups",
      "Azure VNet peering, Private Link & Bicep IaC",
    ],
    additionalCertifications: ["AZ-104: Azure Administrator Associate"],
    expectedLearningHours: 48,
    expectedWeeks: 7,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "GCP practitioners already master containerised cloud ops and transfer efficiently into Azure enterprise landing zones.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-infra-azure",
    sourceSkill: "Kubernetes",
    targetSkill: "Microsoft Azure",
    category: "Technology",
    adjacencyScore: 74,
    commonFoundationalKnowledge: [
      "Linux container networking, ingress controllers, secrets & autoscaling",
      "Production reliability, observability, and declarative infrastructure",
    ],
    transferableConcepts: [
      "Cluster workload orchestration → Azure Kubernetes Service (AKS)",
      "Network policies & service mesh → Azure CNI & Application Gateway",
    ],
    sharedTools: ["kubectl", "Helm", "Terraform", "Prometheus", "ArgoCD"],
    similarCompetencies: ["Platform Engineering", "Cloud Operations"],
    newConceptsToLearn: [
      "Azure subscription billing, Entra ID workload identity & RBAC",
      "Azure networking (VNet, NSG, Private Endpoints) & managed storage",
    ],
    additionalCertifications: ["AZ-104: Azure Administrator Associate"],
    expectedLearningHours: 58,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Strong infrastructure & container discipline accelerates AKS/Azure platform administration with targeted cloud networking study.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-tf-azure",
    sourceSkill: "Terraform / Infrastructure as Code",
    targetSkill: "Microsoft Azure",
    category: "Technology",
    adjacencyScore: 76,
    commonFoundationalKnowledge: [
      "Declarative infrastructure provisioning, state management & drift control",
      "Automated networking, security policies & CI/CD pipelines",
    ],
    transferableConcepts: [
      "Terraform modules → AzureRM & AzAPI provider modules",
      "Policy-as-code → Azure Policy & Landing Zone blueprints",
    ],
    sharedTools: ["Terraform", "GitHub Actions", "Azure DevOps", "OPA"],
    similarCompetencies: ["Cloud Automation", "Platform Engineering"],
    newConceptsToLearn: [
      "Azure subscription governance, Managed Identities & Key Vault integration",
      "Azure networking topologies (Hub-and-Spoke, Private Link)",
    ],
    additionalCertifications: ["AZ-104: Azure Administrator Associate"],
    expectedLearningHours: 52,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "IaC engineers already understand cloud resource lifecycle and only need Azure-specific service semantics and Entra ID controls.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-py-java",
    sourceSkill: "Python",
    targetSkill: "Java",
    category: "Technology",
    adjacencyScore: 71,
    commonFoundationalKnowledge: [
      "Algorithms, data structures, control flow, and software modularity",
      "REST API design, unit testing, Git workflows, and debugging",
    ],
    transferableConcepts: [
      "Classes & inheritance → Java OOP, interfaces & generics",
      "FastAPI / Django services → Spring Boot microservices",
      "pytest → JUnit 5 & Mockito",
    ],
    sharedTools: ["Git", "Docker", "PostgreSQL", "REST / OpenAPI", "CI/CD"],
    similarCompetencies: ["Software Engineering", "System Design"],
    newConceptsToLearn: [
      "Static typing, JVM memory model, garbage collection & concurrency",
      "Java Streams API, Optional, and functional interfaces",
      "Maven / Gradle builds and Spring Boot dependency injection",
    ],
    additionalCertifications: ["Oracle Certified Professional: Java SE 21 Developer"],
    expectedLearningHours: 68,
    expectedWeeks: 9,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Core programming logic transfers cleanly; primary effort is mastering static typing, JVM internals, and the Spring ecosystem.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-java-py",
    sourceSkill: "Java",
    targetSkill: "Python",
    category: "Technology",
    adjacencyScore: 76,
    commonFoundationalKnowledge: [
      "Software engineering principles, OOP, APIs & automated testing",
      "Data structures, concurrency patterns & database integration",
    ],
    transferableConcepts: [
      "Spring Boot APIs → FastAPI / Flask services",
      "Streams & collections → Python list comprehensions & generators",
    ],
    sharedTools: ["Git", "Docker", "SQL", "CI/CD Pipelines"],
    similarCompetencies: ["Backend Engineering", "Automation"],
    newConceptsToLearn: [
      "Pythonic idioms, dynamic typing & type hints (mypy / Pydantic)",
      "Virtual environments (uv/venv) & PyData ecosystem (pandas, NumPy)",
    ],
    additionalCertifications: ["PCAP: Certified Associate in Python Programming"],
    expectedLearningHours: 48,
    expectedWeeks: 7,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "Experienced Java engineers rapidly adopt Python syntax and immediately unlock Data & GenAI pathways.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-py-r",
    sourceSkill: "Python",
    targetSkill: "R Statistical Programming",
    category: "Technology",
    adjacencyScore: 79,
    commonFoundationalKnowledge: [
      "Dataframes, vectorised computation, exploratory data analysis",
      "Hypothesis testing, regression modelling & reproducible notebooks",
    ],
    transferableConcepts: [
      "pandas DataFrame → dplyr / tidyr tidyverse pipelines",
      "matplotlib / seaborn → ggplot2 grammar of graphics",
      "scikit-learn → tidymodels / caret",
    ],
    sharedTools: ["Jupyter / Quarto", "Git", "SQL"],
    similarCompetencies: ["Statistical Analysis", "Data Storytelling"],
    newConceptsToLearn: [
      "R functional idioms, formula syntax & non-standard evaluation",
      "Bioconductor / CRAN statistical packages & Shiny dashboards",
    ],
    additionalCertifications: ["Posit / R Data Science Applied Credential"],
    expectedLearningHours: 44,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Stable",
    rationale:
      "High conceptual overlap in analytical programming; learning centres on R's tidyverse syntax and statistical libraries.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-sql-py",
    sourceSkill: "SQL",
    targetSkill: "Python",
    category: "Technology",
    adjacencyScore: 68,
    commonFoundationalKnowledge: [
      "Relational data modelling, joins, aggregations & data quality logic",
      "Analytical problem decomposition and schema validation",
    ],
    transferableConcepts: [
      "GROUP BY / window functions → pandas groupby & transform",
      "SQL CTE pipelines → modular Python ETL scripts",
    ],
    sharedTools: ["PostgreSQL", "Snowflake", "Databricks", "dbt"],
    similarCompetencies: ["Data Engineering", "Analytical Problem Solving"],
    newConceptsToLearn: [
      "Imperative & object-oriented programming, functions & error handling",
      "REST API ingestion, packages, and automated unit testing",
    ],
    additionalCertifications: ["Python for Data Engineering Practitioner"],
    expectedLearningHours: 64,
    expectedWeeks: 9,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "SQL practitioners understand set-based data transformations well; moving to Python adds imperative automation and ML capability.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-excel-sql",
    sourceSkill: "Excel & Spreadsheet Analytics",
    targetSkill: "SQL",
    category: "Technology",
    adjacencyScore: 78,
    commonFoundationalKnowledge: [
      "Tabular datasets, lookup relationships, pivot aggregations & filtering",
      "KPI calculation accuracy and business reporting rules",
    ],
    transferableConcepts: [
      "XLOOKUP / VLOOKUP → SQL LEFT JOIN / INNER JOIN",
      "Pivot Tables → GROUP BY, SUM & HAVING",
      "IF / SUMIFS → CASE WHEN & WHERE filters",
    ],
    sharedTools: ["CSV / Parquet", "BI Connectors", "Power Query"],
    similarCompetencies: ["Business Reporting", "Data Validation"],
    newConceptsToLearn: [
      "Relational schemas, primary/foreign keys & normalisation",
      "Window functions (ROW_NUMBER, LAG) and query performance",
    ],
    additionalCertifications: ["SQL for Business & People Analysts"],
    expectedLearningHours: 36,
    expectedWeeks: 5,
    difficulty: "Low",
    industryRelevance: "High",
    rationale:
      "Mental model of tables, lookups, and pivots maps directly onto SQL joins and aggregations.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-excel-pbi",
    sourceSkill: "Excel & Spreadsheet Analytics",
    targetSkill: "Power BI",
    category: "Technology",
    adjacencyScore: 85,
    commonFoundationalKnowledge: [
      "Business KPI reporting, Power Query transforms & Pivot logic",
      "Executive chart literacy and financial/HR metric definitions",
    ],
    transferableConcepts: [
      "Power Query (M) → Power BI data preparation (identical engine)",
      "Excel formulas → DAX calculated columns & measures",
      "Pivot Charts → interactive cross-filtered visuals",
    ],
    sharedTools: ["Power Query", "Microsoft 365", "SharePoint / Fabric"],
    similarCompetencies: ["Data Visualisation", "Executive Reporting"],
    newConceptsToLearn: [
      "Star-schema data modelling & relationship cardinality",
      "DAX filter context (CALCULATE, time intelligence) & row-level security",
    ],
    additionalCertifications: ["Microsoft PL-300: Power BI Data Analyst Associate"],
    expectedLearningHours: 38,
    expectedWeeks: 5,
    difficulty: "Low",
    industryRelevance: "High",
    rationale:
      "Shared Microsoft Power Query & formula heritage makes Excel → Power BI one of the highest-ROI internal transitions.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-pbi-tableau",
    sourceSkill: "Power BI",
    targetSkill: "Tableau",
    category: "Technology",
    adjacencyScore: 84,
    commonFoundationalKnowledge: [
      "Dimensional data modelling, KPI design & visual hierarchy",
      "Interactive dashboard filtering, drill-downs & stakeholder storytelling",
    ],
    transferableConcepts: [
      "DAX measures → Tableau Calculated Fields & LOD expressions",
      "Power BI slicers → Tableau dashboard filter actions",
    ],
    sharedTools: ["SQL", "Snowflake", "BigQuery", "Excel"],
    similarCompetencies: ["BI Engineering", "Data Storytelling"],
    newConceptsToLearn: [
      "Tableau Shelves, Marks Card & Level of Detail (FIXED/INCLUDE/EXCLUDE)",
      "Tableau Server / Cloud governance & Hyper extract tuning",
    ],
    additionalCertifications: ["Tableau Certified Data Analyst"],
    expectedLearningHours: 32,
    expectedWeeks: 4,
    difficulty: "Low",
    industryRelevance: "High",
    rationale:
      "BI fundamentals are directly reusable; focus is Tableau's visual grammar and LOD expressions.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-qa-auto",
    sourceSkill: "Manual Testing",
    targetSkill: "Test Automation (Selenium / Playwright)",
    category: "Technology",
    adjacencyScore: 77,
    commonFoundationalKnowledge: [
      "Test case design, boundary testing, defect triage & SDLC quality gates",
      "Web DOM inspection, API status codes & regression planning",
    ],
    transferableConcepts: [
      "Manual test scripts → Page Object Model automated specs",
      "Exploratory bug reproduction → deterministic CI regression suites",
    ],
    sharedTools: ["Jira", "Postman", "Browser DevTools", "Git"],
    similarCompetencies: ["Quality Engineering", "Release Governance"],
    newConceptsToLearn: [
      "TypeScript / Python scripting for Playwright or Selenium WebDriver",
      "Stable selectors, async waits, mocking & CI/CD parallel execution",
    ],
    additionalCertifications: ["ISTQB Certified Tester – Test Automation Engineer"],
    expectedLearningHours: 56,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Quality mindset and domain edge-case intuition carry over completely; primary delta is test code structure and CI execution.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-dev-ai",
    sourceSkill: "Java",
    targetSkill: "Generative AI & LLMs",
    category: "Technology",
    adjacencyScore: 68,
    commonFoundationalKnowledge: [
      "Production software architecture, REST APIs, latency & reliability trade-offs",
      "Automated testing, security boundaries, and enterprise deployment",
    ],
    transferableConcepts: [
      "Service integration → LLM API orchestration & structured tool calling",
      "Unit/integration testing → prompt & model evaluation harnesses",
    ],
    sharedTools: ["Git", "Docker", "REST APIs", "Cloud Platforms"],
    similarCompetencies: ["Software Engineering", "AI-Assisted Development"],
    newConceptsToLearn: [
      "Prompt engineering, embeddings, token economics & context design",
      "Hallucination guardrails, RAG retrieval & responsible AI controls",
    ],
    additionalCertifications: ["Nexora GenAI Application Developer Credential"],
    expectedLearningHours: 64,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Traditional software engineers already own production reliability and evolve rapidly into AI-assisted & GenAI engineering.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-tech-cyber-cloudsec",
    sourceSkill: "SIEM & SOC Operations",
    targetSkill: "Cloud Security",
    category: "Technology",
    adjacencyScore: 81,
    commonFoundationalKnowledge: [
      "Threat detection, incident response, least-privilege access & compliance",
      "Log correlation, vulnerability prioritisation & security architecture",
    ],
    transferableConcepts: [
      "On-prem SIEM alerting → CloudTrail / Defender / Chronicle telemetry",
      "Network firewalls → Cloud Security Groups, WAF & Zero Trust IAM",
    ],
    sharedTools: ["SIEM", "IAM Policies", "Vulnerability Scanners", "Python"],
    similarCompetencies: ["Cyber Defence", "Security Governance"],
    newConceptsToLearn: [
      "Cloud Security Posture Management (CSPM) & container/K8s hardening",
      "IAM privilege escalation paths & IaC security scanning (Checkov/tfsec)",
    ],
    additionalCertifications: [
      "CCSP: Certified Cloud Security Professional",
      "AWS Security Specialty",
    ],
    expectedLearningHours: 54,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Core cybersecurity threat models transfer directly; delta is cloud-native IAM, APIs, and container posture tooling.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-aws-cloudsec",
    sourceSkill: "AWS",
    targetSkill: "Cloud Security",
    category: "Technology",
    adjacencyScore: 78,
    commonFoundationalKnowledge: [
      "Cloud IAM, VPC segmentation, KMS encryption & multi-account architecture",
      "Infrastructure as Code & production change controls",
    ],
    transferableConcepts: [
      "IAM roles & SCPs → Zero Trust identity governance",
      "VPC security groups & CloudTrail → cloud threat detection & CSPM",
    ],
    sharedTools: ["AWS", "Terraform", "CloudTrail", "Kubernetes"],
    similarCompetencies: ["Cloud Architecture", "Risk & Compliance"],
    newConceptsToLearn: [
      "Threat modelling, MITRE ATT&CK for Cloud & incident forensics",
      "Compliance frameworks (ISO 27001, SOC 2, DPDP) & secret scanning",
    ],
    additionalCertifications: ["AWS Certified Security – Specialty"],
    expectedLearningHours: 56,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Cloud engineers who know AWS internals need only security operations, threat modelling, and compliance controls.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-py-ml",
    sourceSkill: "Python",
    targetSkill: "Machine Learning",
    category: "Technology",
    adjacencyScore: 76,
    commonFoundationalKnowledge: [
      "Python scripting, data manipulation & modular code design",
      "Quantitative debugging and reproducible experiment workflows",
    ],
    transferableConcepts: [
      "Python data pipelines → feature engineering & preprocessing",
      "Automated testing → cross-validation & model evaluation",
    ],
    sharedTools: ["Python", "Jupyter", "Git", "SQL"],
    similarCompetencies: ["Analytical Engineering", "Algorithmic Problem Solving"],
    newConceptsToLearn: [
      "Supervised/unsupervised algorithms, bias-variance & regularisation",
      "scikit-learn / PyTorch workflows & error analysis",
    ],
    additionalCertifications: ["AWS Certified Machine Learning – Specialty"],
    expectedLearningHours: 72,
    expectedWeeks: 10,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Python fluency eliminates language friction so learners focus entirely on modelling and statistical evaluation.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-genai-rag",
    sourceSkill: "Generative AI & LLMs",
    targetSkill: "Retrieval-Augmented Generation (RAG)",
    category: "Technology",
    adjacencyScore: 88,
    commonFoundationalKnowledge: [
      "LLM prompting, context windows, embeddings & evaluation metrics",
      "Enterprise data privacy and grounded response design",
    ],
    transferableConcepts: [
      "Prompt templates → grounded citation prompts",
      "LLM API calls → hybrid vector + BM25 retrieval pipelines",
    ],
    sharedTools: ["Python", "Vector DBs", "LangChain / LlamaIndex", "OpenAI / Gemini APIs"],
    similarCompetencies: ["AI Engineering", "Information Retrieval"],
    newConceptsToLearn: [
      "Semantic chunking, reranking, embedding drift & RAGAS evaluation",
      "Document ACL permission-aware indexing at enterprise scale",
    ],
    additionalCertifications: ["Nexora Production RAG Architecture Certificate"],
    expectedLearningHours: 36,
    expectedWeeks: 5,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "Direct specialisation built immediately on LLM fundamentals — fastest path to closing Nexora's -315 FTE RAG gap.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-tech-rag-agentic",
    sourceSkill: "Retrieval-Augmented Generation (RAG)",
    targetSkill: "Agentic AI Frameworks",
    category: "Technology",
    adjacencyScore: 85,
    commonFoundationalKnowledge: [
      "LLM orchestration, retrieval tools, structured JSON outputs & evals",
      "Latency, token cost, and safety guardrails",
    ],
    transferableConcepts: [
      "RAG retrieval steps → multi-tool agent nodes & memory state",
      "Groundedness evals → trajectory & human-in-the-loop audit checks",
    ],
    sharedTools: ["Python", "LangGraph", "MCP", "Observability Tracers"],
    similarCompetencies: ["AI Systems Architecture", "Workflow Automation"],
    newConceptsToLearn: [
      "Stateful agent graphs, planning loops, tool-error recovery & sandboxing",
      "Multi-agent delegation, approval gates & deterministic fallback",
    ],
    additionalCertifications: ["Nexora Agentic AI Systems Architect"],
    expectedLearningHours: 44,
    expectedWeeks: 6,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Fastest-growing emerging capability (+140% YoY); RAG practitioners already master LLM grounding and tool calling.",
    dataTag: "Nexora Dataset",
  },

  // HUMAN RESOURCES
  {
    id: "adj-hr-ops-analytics",
    sourceSkill: "HR Operations",
    targetSkill: "HR Analytics",
    category: "Human Resources",
    adjacencyScore: 80,
    commonFoundationalKnowledge: [
      "Employee lifecycle processes (hire-to-retire), headcount & attrition definitions",
      "HRIS data structures, compliance privacy & stakeholder reporting",
    ],
    transferableConcepts: [
      "Monthly headcount & attendance trackers → automated KPI dashboards",
      "Operational exception audits → root-cause attrition & funnel diagnostics",
    ],
    sharedTools: ["HRIS Platforms", "Excel", "Power BI", "Survey Tools"],
    similarCompetencies: ["People Data Stewardship", "Process Discipline", "Stakeholder Advisory"],
    newConceptsToLearn: [
      "SQL querying, cohort & retention rate modelling, and funnel conversion analysis",
      "Executive storytelling with Power BI and statistical significance basics",
    ],
    additionalCertifications: ["AIHR People Analytics Certificate", "Microsoft PL-300"],
    expectedLearningHours: 48,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "HR Operations staff already own the source data and business definitions; adding SQL, BI, and statistical storytelling unlocks HR Analytics.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-pbi-analytics",
    sourceSkill: "Power BI / Data Visualisation",
    targetSkill: "HR Analytics",
    category: "Human Resources",
    adjacencyScore: 84,
    commonFoundationalKnowledge: [
      "Dimensional KPI design, interactive dashboards & executive visual storytelling",
      "Data modelling, DAX/SQL aggregation & metric governance",
    ],
    transferableConcepts: [
      "Business KPI dashboards → headcount, attrition & hiring funnel scorecards",
      "Row-level security → sensitive people-data privacy & RBAC reporting",
    ],
    sharedTools: ["Power BI", "SQL", "Excel", "HRIS Extracts"],
    similarCompetencies: ["Data Storytelling", "Executive Reporting", "Data Governance"],
    newConceptsToLearn: [
      "HR domain metrics (regrettable attrition, span of control, quality of hire)",
      "People data privacy ethics, anonymisation & HRBP advisory framing",
    ],
    additionalCertifications: ["AIHR People Analytics Certificate"],
    expectedLearningHours: 36,
    expectedWeeks: 5,
    difficulty: "Low",
    industryRelevance: "Critical",
    rationale:
      "BI specialists already command Power BI and SQL; learning HR domain metrics and privacy governance enables rapid transition into People Analytics.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-hr-proc-analytics",
    sourceSkill: "Process Mining",
    targetSkill: "HR Analytics",
    category: "Human Resources",
    adjacencyScore: 76,
    commonFoundationalKnowledge: [
      "Workflow funnel diagnostics, bottleneck analysis & SLA cycle-time metrics",
      "Operational data hygiene and stakeholder process consulting",
    ],
    transferableConcepts: [
      "Process bottleneck mining → recruiting & onboarding funnel drop-off diagnostics",
      "SLA variance tracking → retention cohort & workforce capacity dashboards",
    ],
    sharedTools: ["SQL", "Power BI", "Excel", "Process Telemetry"],
    similarCompetencies: ["Process Diagnostics", "Quantitative Analysis", "Stakeholder Advisory"],
    newConceptsToLearn: [
      "HRIS schemas, employee lifecycle definitions & people privacy safeguards",
      "Workforce segmentation, survey analysis & executive HR storytelling",
    ],
    additionalCertifications: ["AIHR People Analytics Certificate"],
    expectedLearningHours: 48,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "BPM & Operations analysts skilled in Process Mining translate funnel and cycle-time thinking cleanly into People Analytics.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-hr-req-analytics",
    sourceSkill: "Requirements Analysis",
    targetSkill: "HR Analytics",
    category: "Human Resources",
    adjacencyScore: 72,
    commonFoundationalKnowledge: [
      "Translating ambiguous stakeholder questions into measurable KPI specifications",
      "Structured documentation, governance & cross-functional facilitation",
    ],
    transferableConcepts: [
      "Business requirement gathering → HR leadership insight scoping",
      "Acceptance criteria → metric definition dictionaries & audit checks",
    ],
    sharedTools: ["Excel", "Power BI", "Jira / Confluence"],
    similarCompetencies: ["Stakeholder Advisory", "Analytical Framing"],
    newConceptsToLearn: [
      "SQL querying, Power BI dashboard authoring & attrition cohort statistics",
      "People data confidentiality & ethical reporting standards",
    ],
    additionalCertifications: ["AIHR People Analytics Certificate", "Microsoft PL-300"],
    expectedLearningHours: 54,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Business analysts excel at framing executive questions; adding SQL/BI and HR metric literacy bridges cleanly into HR Analytics.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-hr-rec-ti",
    sourceSkill: "Recruitment & Talent Acquisition",
    targetSkill: "Talent Intelligence",
    category: "Human Resources",
    adjacencyScore: 82,
    commonFoundationalKnowledge: [
      "External labour market dynamics, role scoping & candidate pipelines",
      "Compensation benchmarks, sourcing channels & hiring velocity metrics",
    ],
    transferableConcepts: [
      "Boolean sourcing → labour market supply/scarcity mapping",
      "Hiring funnel reviews → build-vs-buy talent feasibility advisories",
    ],
    sharedTools: ["ATS", "LinkedIn Talent Insights", "Power BI", "Excel"],
    similarCompetencies: ["Market Research", "Strategic Advisory"],
    newConceptsToLearn: [
      "External labour market datasets, location feasibility & competitor skill benchmarking",
      "Combining internal skills inventory with external scarcity indices",
    ],
    additionalCertifications: ["Talent Intelligence Practitioner Certificate"],
    expectedLearningHours: 40,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Rising",
    rationale:
      "Recruiters already hold sharp market intuition; formalising market data synthesis turns sourcing into Talent Intelligence.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-payroll-hris",
    sourceSkill: "Payroll Operations",
    targetSkill: "HRIS Administration",
    category: "Human Resources",
    adjacencyScore: 83,
    commonFoundationalKnowledge: [
      "Employee master data integrity, statutory rules & audit reconciliation",
      "Role-based access controls, cut-off schedules & error diagnostics",
    ],
    transferableConcepts: [
      "Payroll batch validation → HRIS workflow & integration monitoring",
      "Statutory rule tables → configurable HRIS business rules & security groups",
    ],
    sharedTools: ["Workday / SAP SuccessFactors", "Excel", "Reporting Engines"],
    similarCompetencies: ["Systems Precision", "Compliance Governance"],
    newConceptsToLearn: [
      "Core HCM configuration, org-chart security roles & API connector troubleshooting",
      "Release testing, sandbox governance & custom report building",
    ],
    additionalCertifications: ["Workday Pro HCM / SAP SuccessFactors Associate"],
    expectedLearningHours: 50,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Payroll specialists bring unmatched data accuracy and compliance discipline needed for enterprise HRIS administration.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-ld-la",
    sourceSkill: "Learning & Development",
    targetSkill: "Learning Analytics",
    category: "Human Resources",
    adjacencyScore: 79,
    commonFoundationalKnowledge: [
      "Instructional design, competency frameworks & training evaluation (Kirkpatrick)",
      "LMS course taxonomy, completion tracking & learner engagement",
    ],
    transferableConcepts: [
      "Post-training feedback surveys → skill-lift & mobility ROI measurement",
      "Curriculum mapping → gap-to-course attribution analytics",
    ],
    sharedTools: ["LMS / LXP", "Power BI", "Excel", "Survey Platforms"],
    similarCompetencies: ["Capability Measurement", "Stakeholder Storytelling"],
    newConceptsToLearn: [
      "Pre/post proficiency lift analysis, cohort completion funnels & SQL basics",
      "Linking learning completions to internal mobility and project performance",
    ],
    additionalCertifications: ["People & Learning Analytics Specialist"],
    expectedLearningHours: 42,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Rising",
    rationale:
      "L&D practitioners know learning pedagogy deeply and can rapidly layer measurement analytics to prove capability ROI.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-gen-hrbp",
    sourceSkill: "HR Generalist",
    targetSkill: "HR Business Partner",
    category: "Human Resources",
    adjacencyScore: 78,
    commonFoundationalKnowledge: [
      "Employee relations, performance cycles, policy guidance & talent reviews",
      "Cross-functional stakeholder communication and conflict resolution",
    ],
    transferableConcepts: [
      "Manager policy coaching → strategic org design & workforce advisory",
      "Operational HR delivery → aligning talent plans to BU P&L goals",
    ],
    sharedTools: ["HRIS", "People Dashboards", "Workforce Planning Models"],
    similarCompetencies: ["Stakeholder Management", "Organisational Consulting"],
    newConceptsToLearn: [
      "Commercial acumen, span-of-control design & predictive workforce planning",
      "Executive influencing and change leadership during reorganisations",
    ],
    additionalCertifications: ["SHRM-SCP / CIPD Strategic People Partnering"],
    expectedLearningHours: 56,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Broad generalist foundation provides trust across managers; transition centres on commercial and strategic consulting skills.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-wfp-swfp",
    sourceSkill: "Workforce Planning",
    targetSkill: "Strategic Workforce Planning",
    category: "Human Resources",
    adjacencyScore: 84,
    commonFoundationalKnowledge: [
      "Headcount budgeting, attrition tracking & hiring demand forecasting",
      "Org hierarchy and cost-centre reporting",
    ],
    transferableConcepts: [
      "12-month headcount tracker → 3-year H0–H3 skill supply/demand scenario modelling",
      "Hiring requisition plans → Build vs Buy vs Borrow vs Bot portfolio trade-offs",
    ],
    sharedTools: ["Excel", "Power BI", "Scenario Planners", "HRIS"],
    similarCompetencies: ["Strategic Forecasting", "Financial Modelling"],
    newConceptsToLearn: [
      "Skill-level gap forecasting, transferable adjacency modelling & AI disruption scenarios",
      "C-suite trade-off facilitation linking skills directly to revenue KPIs",
    ],
    additionalCertifications: ["HCI Strategic Workforce Planning (SWP)"],
    expectedLearningHours: 48,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "Critical",
    rationale:
      "Elevates operational headcount tracking into multi-horizon skill & scenario planning tied to business strategy.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-hr-ir-er",
    sourceSkill: "Industrial Relations",
    targetSkill: "Strategic Employee Relations",
    category: "Human Resources",
    adjacencyScore: 75,
    commonFoundationalKnowledge: [
      "Labour law compliance, grievance mediation, negotiation & workplace fairness",
      "Policy interpretation and risk mitigation",
    ],
    transferableConcepts: [
      "Collective bargaining → proactive workplace culture & hybrid-work governance",
      "Case resolution → systemic root-cause sentiment & retention diagnostics",
    ],
    sharedTools: ["Case Management Systems", "Pulse Survey Analytics"],
    similarCompetencies: ["Negotiation", "Governance & Risk Management"],
    newConceptsToLearn: [
      "Proactive employee listening, psychosocial safety & modern distributed-work policies",
      "Partnering with analytics to prevent escalations before they arise",
    ],
    additionalCertifications: ["Strategic Employee Relations & Workplace Governance"],
    expectedLearningHours: 40,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Stable",
    rationale:
      "Deep legal and mediation expertise shifts naturally from reactive dispute resolution to proactive culture & trust architecture.",
    dataTag: "DEMO DATA",
  },

  // BUSINESS
  {
    id: "adj-biz-finacc-finan",
    sourceSkill: "Financial Accounting",
    targetSkill: "Financial Analysis (FP&A)",
    category: "Business",
    adjacencyScore: 81,
    commonFoundationalKnowledge: [
      "P&L, balance sheet, cash flow mechanics & revenue recognition",
      "Variance reconciliation and spreadsheet modelling discipline",
    ],
    transferableConcepts: [
      "Historical close & ledger accuracy → forward-looking driver-based forecasts",
      "Audit variance notes → executive margin & scenario commentary",
    ],
    sharedTools: ["Excel", "ERP Systems", "Power BI"],
    similarCompetencies: ["Commercial Acumen", "Quantitative Rigour"],
    newConceptsToLearn: [
      "Driver-based forecasting, sensitivity scenarios & capital allocation (NPV/IRR)",
      "Business-partner storytelling for non-finance BU leaders",
    ],
    additionalCertifications: ["FMVA: Financial Modeling & Valuation Analyst"],
    expectedLearningHours: 52,
    expectedWeeks: 7,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Accountants already master financial mechanics; transition shifts focus from historical compliance to forward-looking decision modelling.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-biz-sales-revops",
    sourceSkill: "Sales Operations",
    targetSkill: "Revenue Operations (RevOps)",
    category: "Business",
    adjacencyScore: 85,
    commonFoundationalKnowledge: [
      "CRM hygiene, pipeline forecasting, territory design & quota administration",
      "Deal-desk workflows and conversion-rate diagnostics",
    ],
    transferableConcepts: [
      "Sales funnel reporting → full-funnel Marketing + Sales + Customer Success telemetry",
      "CRM workflows → unified go-to-market automation & NRR forecasting",
    ],
    sharedTools: ["Salesforce / HubSpot", "SQL", "Power BI / Tableau"],
    similarCompetencies: ["GTM Systems", "Analytical Operations"],
    newConceptsToLearn: [
      "Attribution modelling, customer retention/expansion (NRR) & cross-funnel governance",
      "RevOps tech-stack architecture and pricing/packaging analytics",
    ],
    additionalCertifications: ["RevOps Co-op / HubSpot Revenue Operations Certification"],
    expectedLearningHours: 40,
    expectedWeeks: 6,
    difficulty: "Low",
    industryRelevance: "Rising",
    rationale:
      "Directly expands sales-only pipeline mastery across the full end-to-end customer revenue lifecycle.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-biz-mkt-mkta",
    sourceSkill: "Marketing",
    targetSkill: "Marketing Analytics",
    category: "Business",
    adjacencyScore: 76,
    commonFoundationalKnowledge: [
      "Campaign funnels, audience segmentation, CAC/LTV & channel strategy",
      "Brand & demand-generation objectives",
    ],
    transferableConcepts: [
      "Campaign performance tracking → multi-touch attribution & A/B experimentation",
      "Audience personas → behavioural cohort & propensity segmentation",
    ],
    sharedTools: ["GA4", "CRM", "Looker / Power BI", "Excel"],
    similarCompetencies: ["Customer Insights", "Commercial Storytelling"],
    newConceptsToLearn: [
      "SQL querying, statistical lift testing & marketing mix modelling (MMM)",
      "Automated attribution dashboards and experiment design",
    ],
    additionalCertifications: ["Google Analytics & Marketing Analytics Specialist"],
    expectedLearningHours: 54,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Marketers already understand campaign causality; adding SQL, experiment design, and attribution unlocks Marketing Analytics.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-biz-ops-sca",
    sourceSkill: "Operations Management",
    targetSkill: "Supply Chain Analytics",
    category: "Business",
    adjacencyScore: 78,
    commonFoundationalKnowledge: [
      "Process throughput, SLA bottlenecks, inventory flow & vendor performance",
      "Lean / Six Sigma continuous improvement principles",
    ],
    transferableConcepts: [
      "Operational SLA tracking → end-to-end lead-time & stockout forecasting",
      "Capacity balancing → network optimisation & scenario simulation",
    ],
    sharedTools: ["ERP", "Excel", "Power BI", "Process Mining"],
    similarCompetencies: ["Process Optimisation", "Quantitative Operations"],
    newConceptsToLearn: [
      "Demand forecasting, safety-stock modelling & SQL/Python optimisation scripts",
      "Control-tower KPIs and supplier risk analytics",
    ],
    additionalCertifications: ["MITx / ASCM Supply Chain Analytics Credential"],
    expectedLearningHours: 60,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Strong operational intuition on bottlenecks translates naturally into data-driven supply chain modelling.",
    dataTag: "DEMO DATA",
  },
  {
    id: "adj-biz-ba-pm",
    sourceSkill: "Business Analysis & Requirements",
    targetSkill: "Product Management",
    category: "Business",
    adjacencyScore: 80,
    commonFoundationalKnowledge: [
      "User stories, stakeholder discovery, backlog prioritisation & acceptance criteria",
      "Agile delivery ceremonies and cross-functional engineering collaboration",
    ],
    transferableConcepts: [
      "Requirements elicitation → customer problem discovery & JTBD validation",
      "Functional specifications → outcome-oriented product roadmaps & PRDs",
    ],
    sharedTools: ["Jira", "Confluence", "Figma", "Product Analytics"],
    similarCompetencies: ["Stakeholder Management", "Agile Delivery", "Structured Problem Solving"],
    newConceptsToLearn: [
      "Product strategy, commercial business cases, pricing & north-star metrics",
      "Experimentation (A/B testing), go-to-market launches & roadmap trade-offs",
    ],
    additionalCertifications: ["Pragmatic Institute / Reforge Product Management"],
    expectedLearningHours: 52,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "BAs already bridge business and engineering; moving to Product Management adds outcome ownership and commercial strategy.",
    dataTag: "Nexora Dataset",
  },
  {
    id: "adj-biz-bpm-hr",
    sourceSkill: "Process Mining & Automation Analysis",
    targetSkill: "HR Analytics",
    category: "Human Resources",
    adjacencyScore: 72,
    commonFoundationalKnowledge: [
      "Workflow bottleneck diagnostics, cycle-time metrics & data quality audits",
      "Operational KPI design and stakeholder reporting",
    ],
    transferableConcepts: [
      "Process event logs → hire-to-retire & onboarding funnel analytics",
      "SLA variance tracking → workforce utilisation & attrition early-warning metrics",
    ],
    sharedTools: ["Power BI", "Excel", "SQL", "Process Mining"],
    similarCompetencies: ["Process Analytics", "Stakeholder Reporting"],
    newConceptsToLearn: [
      "People data privacy/ethics, HRIS schemas & workforce planning KPIs",
      "Retention cohort analysis and employee engagement correlation",
    ],
    additionalCertifications: ["AIHR People Analytics Certificate"],
    expectedLearningHours: 54,
    expectedWeeks: 8,
    difficulty: "Moderate",
    industryRelevance: "High",
    rationale:
      "Process analysts already master workflow metrics and transfer well into People Operations & HR Analytics.",
    dataTag: "DEMO DATA",
  },
];

// Merge Nexora's 35 Transferable_Skills edges that aren't already in CURATED_ADJACENCIES
function buildInitialAdjacencyMaster(): SkillAdjacencyRelation[] {
  const existingPairs = new Set(
    CURATED_ADJACENCIES.map(
      (r) => `${r.sourceSkill.toLowerCase()}::${r.targetSkill.toLowerCase()}`,
    ),
  );
  const taxByName = new Map(NEXORA_SKILL_TAXONOMY.map((s) => [s.skillName.toLowerCase(), s]));

  const nexoraExtra: SkillAdjacencyRelation[] = [];
  NEXORA_TRANSFERABLE_SKILLS.forEach((edge) => {
    const key = `${edge.fromSkill.toLowerCase()}::${edge.toSkill.toLowerCase()}`;
    if (existingPairs.has(key)) return;
    existingPairs.add(key);

    const def = taxByName.get(edge.toSkill.toLowerCase());
    const cat: AdjacencyDomain =
      def?.skillCategory === "Functional"
        ? "Business"
        : def?.skillCategory === "Behavioural"
          ? "Human Resources"
          : "Technology";
    const score = Math.round(edge.similarityScore * 100);
    const difficulty: TransitionDifficulty =
      score >= 75 ? "Low" : score >= 58 ? "Moderate" : "High";

    const matchingCourse = NEXORA_LEARNING_CATALOG.find(
      (c) => c.skillName.toLowerCase() === edge.toSkill.toLowerCase(),
    );

    nexoraExtra.push({
      id: `adj-nx-${edge.adjacencyId.toLowerCase()}`,
      sourceSkill: edge.fromSkill,
      targetSkill: edge.toSkill,
      category: cat,
      adjacencyScore: score,
      commonFoundationalKnowledge: [
        `${def?.subCategory ?? "Core domain"} architectural fundamentals`,
        "Applied problem solving and production delivery standards",
      ],
      transferableConcepts: [edge.rationale],
      sharedTools: [edge.fromSkill, "Git / Enterprise Delivery Stack"],
      similarCompetencies: [def?.subCategory ?? "Core Engineering", "Applied Delivery"],
      newConceptsToLearn: [
        `${edge.toSkill} core idioms, patterns & production best practices`,
        "Hands-on project validation & assessment readiness",
      ],
      additionalCertifications: matchingCourse?.leadsToCredential
        ? [matchingCourse.courseTitle]
        : [`${edge.toSkill} Practitioner Assessment`],
      expectedLearningHours: Math.max(24, edge.typicalUpskillWeeks * 6),
      expectedWeeks: edge.typicalUpskillWeeks,
      difficulty,
      industryRelevance:
        def?.lifecycleStage === "Emerging"
          ? "Critical"
          : def?.lifecycleStage === "Growing"
            ? "High"
            : "Rising",
      rationale: edge.rationale,
      dataTag: "Nexora Dataset",
    });
  });

  return [...CURATED_ADJACENCIES, ...nexoraExtra];
}

export const INITIAL_ADJACENCY_MASTER: SkillAdjacencyRelation[] = buildInitialAdjacencyMaster();

/* Explicit non-transferable guardrail examples (never assume same-category = transferable) */
export const NON_TRANSFERABLE_EXAMPLES = [
  {
    source: "Payroll Operations",
    target: "Talent Intelligence",
    category: "Human Resources" as AdjacencyDomain,
    reason:
      "Both sit under Human Resources, yet Payroll focuses on statutory compliance and accounting accuracy while Talent Intelligence requires external labour-market research and sourcing strategy.",
  },
  {
    source: "UI/UX / React Frontend",
    target: "SIEM & SOC Operations",
    category: "Technology" as AdjacencyDomain,
    reason:
      "Both are Technology skills, yet frontend UI engineering shares minimal foundational overlap with network packet forensics and security incident response.",
  },
  {
    source: "Manual BPM Processing",
    target: "MLOps / LLMOps",
    category: "Business" as AdjacencyDomain,
    reason:
      "Requires multi-hop foundational progression (SQL → Python → Cloud/Containers) rather than a direct single-step transition.",
  },
];

/* ============================================================================
 * 2. EMPLOYEE LEARNING READINESS & TRANSITION FEASIBILITY ENGINE (PHASES 2 & 5)
 * ============================================================================ */

export interface LearningReadinessProfile {
  employeeId: string;
  employeeName: string;
  readinessScore: number; // 0–100 model estimate from permitted evidence only
  readinessBand: "High Readiness" | "Moderate Readiness" | "Building Momentum";
  coursesCompleted: number;
  coursesInProgress: number;
  avgAssessmentScore: number | null;
  validatedSkillRatioPct: number;
  avgProjectRating: number | null;
  weeklyLearningHours: number;
  declaredWillingnessToReskill: number | null; // 1–5 from Pulse survey, or null
  priorTransitionsCount: number;
  evidenceSignals: string[];
  guardrailNote: string;
}

export interface TransitionFeasibilityAssessment {
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  employeeGrade: string;
  businessUnit: string;
  location: string;
  sourceSkill: string;
  sourceLevel: number;
  sourceVerified: boolean;
  targetSkill: string;
  targetLevel: number;
  currentTargetLevel: number;
  relationId: string;
  category: AdjacencyDomain;
  // A–G required outputs
  skillAdjacencyScore: number; // A (0–100)
  transferableKnowledgeScore: number; // B (0–100)
  skillGapScore: number; // C (0–100, higher = larger gap remaining)
  learningReadiness: LearningReadinessProfile; // D
  feasibilityScore: number; // E model-estimated (0–100)
  feasibilityCategory: FeasibilityTier;
  // Distinct 3-stage outcome estimates (never conflated!)
  likelihoodToBegin: {
    label: "High" | "Moderate" | "Low" | "Unknown (Consent Needed)";
    score: number;
    reason: string;
  };
  likelihoodToComplete: { label: "High" | "Moderate" | "Low"; score: number; reason: string };
  likelihoodToAchieveProficiency: {
    label: "High" | "Moderate" | "Low";
    score: number;
    reason: string;
  };
  // F. Development Effort (customised to employee's existing proficiency)
  estimatedHours: number;
  estimatedWeeks: number;
  effortReductionPct: number;
  practicalAssignments: string[];
  assessmentRequirement: string;
  certifications: string[];
  // G. Confidence
  confidenceLevel: ConfidenceLevel;
  confidenceReason: string;
  // Explainable evidence
  corroboratingSkills: { name: string; level: number }[];
  transferableHighlights: string[];
  missingConcepts: string[];
  interestStatus: InterestStatus;
  developmentStatus: "Not Started" | "Invited" | "In Transition Quest" | "Completed";
  limitationNote: string;
}

const SURVEY_BY_EMP = new Map(NEXORA_SURVEYS.map((s) => [s.employeeId, s]));

/**
 * Computes Employee Learning Readiness strictly from permitted learning, assessment,
 * project, and self-declared survey evidence — NEVER from demographic or personal traits.
 */
export function computeEmployeeLearningReadiness(
  employeeId: string,
  liveSkills: Skill[],
  outcomes: TransitionOutcomeRecord[],
): LearningReadinessProfile {
  const emp = NEXORA_EMPLOYEES.find((e) => e.employeeId === employeeId);
  const hist = NEXORA_LEARNING_HISTORY.filter((h) => h.employeeId === employeeId);
  const completed = hist.filter((h) => h.status === "Completed");
  const inProgress = hist.filter((h) => h.status === "In progress");
  const scored = completed.filter((h) => h.assessmentScore !== null);
  const avgAssessment =
    scored.length > 0
      ? Math.round(scored.reduce((s, h) => s + (h.assessmentScore ?? 0), 0) / scored.length)
      : null;

  const contribs = NEXORA_PROJECT_CONTRIBUTIONS.filter((c) => c.employeeId === employeeId);
  const avgProjectRating =
    contribs.length > 0
      ? Number(
          (contribs.reduce((s, c) => s + c.contributionRating, 0) / contribs.length).toFixed(1),
        )
      : null;

  const verifiedCount = liveSkills.filter(
    (s) => s.validation === "Manager verified" || s.validation === "Independently assessed",
  ).length;
  const validatedRatio =
    liveSkills.length > 0 ? Math.round((verifiedCount / liveSkills.length) * 100) : 0;

  const survey = SURVEY_BY_EMP.get(employeeId);
  const weeklyHours = survey?.hoursPerWeekForLearning ?? 4;
  const willingness = survey?.willingnessToReskill ?? null;
  const priorTransitions = outcomes.filter((o) => o.employeeId === employeeId).length;

  // Transparent weighted rubric (strictly behavioural & evidence-based)
  const completionPts = Math.min(25, completed.length * 5);
  const assessmentPts = avgAssessment !== null ? Math.round((avgAssessment / 100) * 25) : 14;
  const projectPts = avgProjectRating !== null ? Math.round((avgProjectRating / 5) * 20) : 12;
  const validationPts = Math.round((validatedRatio / 100) * 15);
  const timePts = Math.min(15, Math.round((weeklyHours / 6) * 15));

  const readinessScore = Math.min(
    98,
    Math.max(38, completionPts + assessmentPts + projectPts + validationPts + timePts),
  );
  const readinessBand: LearningReadinessProfile["readinessBand"] =
    readinessScore >= 76
      ? "High Readiness"
      : readinessScore >= 58
        ? "Moderate Readiness"
        : "Building Momentum";

  const evidenceSignals: string[] = [];
  if (completed.length > 0) {
    evidenceSignals.push(`${completed.length} Nexora Academy courses completed`);
  }
  if (avgAssessment !== null) {
    evidenceSignals.push(
      `${avgAssessment}% average assessment score across ${scored.length} courses`,
    );
  }
  if (avgProjectRating !== null) {
    evidenceSignals.push(
      `${avgProjectRating}/5 average project contribution rating (${contribs.length} engagements)`,
    );
  }
  evidenceSignals.push(
    `${validatedRatio}% of passport skills verified (${verifiedCount}/${liveSkills.length})`,
  );
  evidenceSignals.push(`${weeklyHours} hrs/week declared learning capacity`);
  if (priorTransitions > 0) {
    evidenceSignals.push(
      `${priorTransitions} completed prior skill transition${priorTransitions > 1 ? "s" : ""}`,
    );
  }

  return {
    employeeId,
    employeeName: emp?.fullName ?? employeeId,
    readinessScore,
    readinessBand,
    coursesCompleted: completed.length,
    coursesInProgress: inProgress.length,
    avgAssessmentScore: avgAssessment,
    validatedSkillRatioPct: validatedRatio,
    avgProjectRating,
    weeklyLearningHours: weeklyHours,
    declaredWillingnessToReskill: willingness,
    priorTransitionsCount: priorTransitions,
    evidenceSignals,
    guardrailNote:
      "Assessed strictly from learning completions, assessments, project evidence, and self-declared availability — never from demographic or personal traits. Limited prior exposure does not indicate low potential.",
  };
}

// Helper: find supporting/corroborating skills that strengthen a target transition
const CORROBORATING_MAP: Record<string, string[]> = {
  "microsoft azure": [
    "aws",
    "kubernetes",
    "docker",
    "terraform",
    "linux",
    "python",
    "ci/cd",
    "cloud security",
    "sql",
  ],
  "google cloud platform (gcp)": [
    "aws",
    "microsoft azure",
    "kubernetes",
    "terraform",
    "python",
    "sql",
  ],
  aws: ["microsoft azure", "kubernetes", "docker", "terraform", "linux", "python", "ci/cd"],
  java: [
    "python",
    "spring boot",
    "sql",
    "microservices",
    "git",
    "ci/cd",
    "javascript",
    "typescript",
  ],
  "hr analytics": [
    "sql",
    "power bi",
    "excel",
    "tableau",
    "python",
    "data governance",
    "stakeholder management",
  ],
  "cloud security": [
    "aws",
    "microsoft azure",
    "kubernetes",
    "siem",
    "identity",
    "terraform",
    "linux",
  ],
  "retrieval-augmented generation (rag)": [
    "python",
    "generative ai",
    "machine learning",
    "sql",
    "aws",
    "databricks",
  ],
  "agentic ai frameworks": ["python", "generative ai", "rag", "machine learning", "microservices"],
};

function matchesSkillName(a: string, b: string): boolean {
  const al = a.toLowerCase().trim();
  const bl = b.toLowerCase().trim();
  if (al === bl) return true;
  if (al.includes(bl) || bl.includes(al)) {
    // Avoid false match like "Java" matching "JavaScript"
    if (
      (al === "java" && bl.includes("javascript")) ||
      (bl === "java" && al.includes("javascript"))
    ) {
      return false;
    }
    return true;
  }
  return false;
}

/**
 * Generates an employee-specific Skill Transition Feasibility Assessment (A–G)
 * for moving from a held source skill to a target skill.
 */
export function assessEmployeeTransition(params: {
  employee: EmployeeProfile;
  liveSkills: Skill[];
  relation: SkillAdjacencyRelation;
  targetLevel?: number;
  interestStatus: InterestStatus;
  invitations: TransitionInvitation[];
  quests: CareerQuest[];
  outcomes: TransitionOutcomeRecord[];
}): TransitionFeasibilityAssessment | null {
  const {
    employee,
    liveSkills,
    relation,
    targetLevel = 3,
    interestStatus,
    invitations,
    quests,
    outcomes,
  } = params;

  // Match the employee's source skill
  const sourceHeld = liveSkills.find((s) => matchesSkillName(s.name, relation.sourceSkill));
  if (!sourceHeld || sourceHeld.level < 1) return null;

  const targetHeld = liveSkills.find((s) => matchesSkillName(s.name, relation.targetSkill));
  const currentTargetLevel = targetHeld?.level ?? 0;

  const readiness = computeEmployeeLearningReadiness(employee.id, liveSkills, outcomes);

  // Corroborating foundation skills (e.g., Linux/Python/Terraform for AWS -> Azure)
  const corrobKeys = CORROBORATING_MAP[relation.targetSkill.toLowerCase()] ?? [];
  const corroboratingSkills = liveSkills
    .filter(
      (s) =>
        s.name !== sourceHeld.name &&
        !matchesSkillName(s.name, relation.targetSkill) &&
        corrobKeys.some((k) => s.name.toLowerCase().includes(k)),
    )
    .slice(0, 4)
    .map((s) => ({ name: s.name, level: s.level }));

  const sourceVerified =
    sourceHeld.validation === "Manager verified" ||
    sourceHeld.validation === "Independently assessed";

  // A. Skill Adjacency Score (0–100)
  const skillAdjacencyScore = relation.adjacencyScore;

  // B. Transferable Knowledge Score (0–100)
  // Scales adjacency by source proficiency (L1..L5), verification confidence, and corroborating foundation skills
  const profFactor = Math.min(1.08, 0.48 + sourceHeld.level * 0.14);
  const verifyBonus = sourceVerified ? 4 : -4;
  const corrobBonus = Math.min(12, corroboratingSkills.length * 4);
  const existingTargetBonus = currentTargetLevel * 8;
  const transferableKnowledgeScore = Math.min(
    96,
    Math.max(
      22,
      Math.round(
        skillAdjacencyScore * profFactor + verifyBonus + corrobBonus + existingTargetBonus,
      ),
    ),
  );

  // C. Skill Gap Score (0–100; higher = more left to learn)
  const levelShortfall = Math.max(0, targetLevel - currentTargetLevel);
  const baseGap = levelShortfall === 0 ? 8 : Math.round((levelShortfall / targetLevel) * 100);
  const skillGapScore = Math.max(
    8,
    Math.min(92, Math.round(baseGap * (1 - (transferableKnowledgeScore / 100) * 0.55))),
  );

  // E. Overall Model-Estimated Transition Feasibility (0–100)
  const rawFeasibility = Math.round(
    skillAdjacencyScore * 0.34 +
      transferableKnowledgeScore * 0.34 +
      readiness.readinessScore * 0.24 +
      (100 - skillGapScore) * 0.08,
  );
  const feasibilityScore = Math.min(95, Math.max(25, rawFeasibility));
  const feasibilityCategory: FeasibilityTier =
    feasibilityScore >= 82
      ? "Very High Feasibility"
      : feasibilityScore >= 68
        ? "High Feasibility"
        : feasibilityScore >= 52
          ? "Moderate Feasibility"
          : "Low Feasibility";

  // Separate 3-stage outcome estimates (never conflated!)
  const survey = SURVEY_BY_EMP.get(employee.id);
  const beginScore =
    interestStatus === "interested"
      ? 88
      : interestStatus === "declined"
        ? 15
        : survey?.willingnessToReskill
          ? Math.min(78, 35 + survey.willingnessToReskill * 9)
          : 50;
  const likelihoodToBegin: TransitionFeasibilityAssessment["likelihoodToBegin"] =
    interestStatus === "interested"
      ? {
          label: "High",
          score: beginScore,
          reason: "Employee explicitly expressed interest in this transition pathway.",
        }
      : interestStatus === "declined"
        ? {
            label: "Low",
            score: beginScore,
            reason: "Employee declined this recommendation; do not auto-enrol.",
          }
        : {
            label: "Unknown (Consent Needed)",
            score: beginScore,
            reason:
              "Direct interest for this target skill has not yet been declared. Invite employee to express interest.",
          };

  const completeScore = Math.min(
    94,
    Math.max(
      32,
      Math.round(
        readiness.readinessScore * 0.65 +
          Math.min(25, readiness.weeklyLearningHours * 4) +
          (readiness.coursesCompleted >= 3 ? 8 : 0),
      ),
    ),
  );
  const likelihoodToComplete: TransitionFeasibilityAssessment["likelihoodToComplete"] = {
    label: completeScore >= 74 ? "High" : completeScore >= 55 ? "Moderate" : "Low",
    score: completeScore,
    reason: `Based on ${readiness.coursesCompleted} prior course completions and ${readiness.weeklyLearningHours} hrs/week declared study capacity.`,
  };

  const proficiencyScore = Math.min(
    93,
    Math.max(
      28,
      Math.round(
        transferableKnowledgeScore * 0.55 +
          (readiness.avgAssessmentScore ?? 75) * 0.25 +
          ((readiness.avgProjectRating ?? 3.8) / 5) * 20,
      ),
    ),
  );
  const likelihoodToAchieveProficiency: TransitionFeasibilityAssessment["likelihoodToAchieveProficiency"] =
    {
      label: proficiencyScore >= 75 ? "High" : proficiencyScore >= 56 ? "Moderate" : "Low",
      score: proficiencyScore,
      reason: `Driven by ${relation.sourceSkill} L${sourceHeld.level} foundation${corroboratingSkills.length > 0 ? ` plus ${corroboratingSkills.map((c) => c.name).join(", ")}` : ""} and ${readiness.avgAssessmentScore ?? 75}% assessment track record.`,
    };

  // F. Customised Development Effort (reduces hours based on existing proficiency & corroborating skills)
  const effortReductionPct = Math.min(
    45,
    Math.max(
      0,
      (sourceHeld.level >= 4 ? 24 : sourceHeld.level === 3 ? 14 : 5) +
        corroboratingSkills.length * 4 +
        currentTargetLevel * 12,
    ),
  );
  const estimatedHours = Math.max(
    14,
    Math.round(relation.expectedLearningHours * (1 - effortReductionPct / 100)),
  );
  const estimatedWeeks = Math.max(
    2,
    Math.ceil(estimatedHours / Math.max(3, readiness.weeklyLearningHours)),
  );

  // G. Confidence Level (based strictly on evidence completeness)
  const dataPoints =
    (sourceVerified ? 1 : 0) +
    (readiness.coursesCompleted > 0 ? 1 : 0) +
    (readiness.avgAssessmentScore !== null ? 1 : 0) +
    (readiness.avgProjectRating !== null ? 1 : 0) +
    (interestStatus !== "unknown" ? 1 : 0);

  const confidenceLevel: ConfidenceLevel =
    dataPoints >= 4 ? "High" : dataPoints >= 2 ? "Medium" : "Low";
  const confidenceReason =
    confidenceLevel === "High"
      ? "Supported by verified source proficiency, LMS assessment history, project ratings, and declared preferences."
      : confidenceLevel === "Medium"
        ? "Supported by Skills Passport and project records; direct employee interest or formal assessments will sharpen accuracy."
        : "Limited historical validation data; treat as an exploratory starting point pending manager review and employee input.";

  // Development Status synced with live Quests, Invitations & Passport
  const completedQuest = quests.some(
    (q) =>
      (q.employeeId === employee.id || q.employeeName === employee.name) &&
      q.status === "completed" &&
      q.skillGaps.some((g) => matchesSkillName(g.skill, relation.targetSkill)),
  );
  const activeQuest = quests.some(
    (q) =>
      (q.employeeId === employee.id || q.employeeName === employee.name) &&
      (q.status === "active" ||
        q.status === "pending_approval" ||
        q.status === "awaiting_assessment") &&
      q.skillGaps.some((g) => matchesSkillName(g.skill, relation.targetSkill)),
  );
  const invited = invitations.some(
    (inv) =>
      inv.employeeId === employee.id && matchesSkillName(inv.targetSkill, relation.targetSkill),
  );

  const developmentStatus: TransitionFeasibilityAssessment["developmentStatus"] =
    completedQuest || currentTargetLevel >= targetLevel
      ? "Completed"
      : activeQuest
        ? "In Transition Quest"
        : invited
          ? "Invited"
          : "Not Started";

  return {
    employeeId: employee.id,
    employeeName: employee.name,
    employeeRole: employee.role,
    employeeGrade: employee.grade,
    businessUnit: employee.dept,
    location: employee.location,
    sourceSkill: sourceHeld.name,
    sourceLevel: sourceHeld.level,
    sourceVerified,
    targetSkill: relation.targetSkill,
    targetLevel,
    currentTargetLevel,
    relationId: relation.id,
    category: relation.category,
    skillAdjacencyScore,
    transferableKnowledgeScore,
    skillGapScore,
    learningReadiness: readiness,
    feasibilityScore,
    feasibilityCategory,
    likelihoodToBegin,
    likelihoodToComplete,
    likelihoodToAchieveProficiency,
    estimatedHours,
    estimatedWeeks,
    effortReductionPct,
    practicalAssignments: [
      `Bridge lab: translate an existing ${sourceHeld.name} deliverable into ${relation.targetSkill}`,
      `Production mini-project demonstrating ${relation.newConceptsToLearn[0] ?? relation.targetSkill}`,
    ],
    assessmentRequirement: `Practical portfolio review + L&D/Manager rubric validation to certify ${relation.targetSkill} at Level ${targetLevel}`,
    certifications: relation.additionalCertifications,
    confidenceLevel,
    confidenceReason,
    corroboratingSkills,
    transferableHighlights: relation.transferableConcepts,
    missingConcepts: relation.newConceptsToLearn,
    interestStatus,
    developmentStatus,
    limitationNote:
      "Model-estimated feasibility score (illustrative, calibrated against rule-based adjacency & learning evidence; not a guaranteed statistical probability until calibrated on ≥100 historical org transitions).",
  };
}

/**
 * Computes the best transition assessment per (employee, targetSkill) across the entire workforce.
 */
export function computeAllWorkforceTransitions(params: {
  skillsByEmployee: Record<string, Skill[]>;
  adjacencyList: SkillAdjacencyRelation[];
  employeeInterests: Record<string, InterestStatus>;
  invitations: TransitionInvitation[];
  quests: CareerQuest[];
  outcomes: TransitionOutcomeRecord[];
}): TransitionFeasibilityAssessment[] {
  const { skillsByEmployee, adjacencyList, employeeInterests, invitations, quests, outcomes } =
    params;

  const bestByEmpTarget = new Map<string, TransitionFeasibilityAssessment>();

  TEAM_COHORT.forEach((emp) => {
    const liveSkills = skillsByEmployee[emp.id] ?? [];
    adjacencyList.forEach((rel) => {
      const interestKey = `${emp.id}::${rel.targetSkill.toLowerCase()}`;
      const interestStatus = employeeInterests[interestKey] ?? "unknown";
      const assessment = assessEmployeeTransition({
        employee: emp,
        liveSkills,
        relation: rel,
        targetLevel: 3,
        interestStatus,
        invitations,
        quests,
        outcomes,
      });
      if (!assessment) return;
      // Skip if employee already holds target skill at L4+ (unless they just completed a quest)
      if (assessment.currentTargetLevel >= 4 && assessment.developmentStatus !== "Completed") {
        return;
      }
      const dedupeKey = `${emp.id}::${rel.targetSkill.toLowerCase()}`;
      const existing = bestByEmpTarget.get(dedupeKey);
      if (!existing || assessment.feasibilityScore > existing.feasibilityScore) {
        bestByEmpTarget.set(dedupeKey, assessment);
      }
    });
  });

  return Array.from(bestByEmpTarget.values()).sort(
    (a, b) => b.feasibilityScore - a.feasibilityScore,
  );
}

/* ============================================================================
 * 3. SKILL TRANSITION OPPORTUNITY RADAR & 3-SCENARIO COMPARISON (PHASE 4)
 * ============================================================================ */

export interface OpportunityRadarPreset {
  id: string;
  label: string;
  targetSkill: string;
  forecastDemand12m: number;
  orgBaselineSupply: number; // Org-wide headcount holding target skill today (7,508 FTE scale)
  externalHireCostInr: number; // Per external hire (recruiting + onboarding + ramp)
  externalTimeWeeks: number;
  internalReskillCostInr: number; // Course + certification + mentoring allowance
  summary: string;
  demoTag: string;
}

export const RADAR_DEMO_PRESETS: OpportunityRadarPreset[] = [
  {
    id: "demo-azure",
    label: "Demo 1 · Azure Cloud (25 FTE Demand)",
    targetSkill: "Microsoft Azure",
    forecastDemand12m: 25,
    orgBaselineSupply: 8,
    externalHireCostInr: 420000,
    externalTimeWeeks: 14,
    internalReskillCostInr: 68000,
    summary:
      "Forecasts 25 Azure Cloud professionals needed over 12 months. Analyses internal AWS, GCP, Kubernetes, and IaC talent to close the 17-person gap.",
    demoTag: "DEMO SCENARIO 1",
  },
  {
    id: "demo-java",
    label: "Demo 2 · Python → Java (18 FTE Demand)",
    targetSkill: "Java",
    forecastDemand12m: 18,
    orgBaselineSupply: 9,
    externalHireCostInr: 340000,
    externalTimeWeeks: 11,
    internalReskillCostInr: 55000,
    summary:
      "BFSI core-banking expansion requires 18 Java engineers. Identifies Python developers with strong backend & OOP foundations for accelerated reskilling.",
    demoTag: "DEMO SCENARIO 2",
  },
  {
    id: "demo-hr-analytics",
    label: "Demo 3 · HR Ops → HR Analytics (12 FTE Demand)",
    targetSkill: "HR Analytics",
    forecastDemand12m: 12,
    orgBaselineSupply: 3,
    externalHireCostInr: 310000,
    externalTimeWeeks: 12,
    internalReskillCostInr: 48000,
    summary:
      "People Strategy modernisation needs 12 HR Analytics practitioners. Evaluates HR Operations, Excel/Power BI, and Process Analysts for internal transition.",
    demoTag: "DEMO SCENARIO 3",
  },
  {
    id: "demo-rag",
    label: "Nexora SG01 · RAG Engineering (40 FTE Demand)",
    targetSkill: "Retrieval-Augmented Generation (RAG)",
    forecastDemand12m: 40,
    orgBaselineSupply: 12,
    externalHireCostInr: 580000,
    externalTimeWeeks: 18,
    internalReskillCostInr: 72000,
    summary:
      "Aligned to Nexora SG01 (18% AI revenue share). Reskills GenAI, Machine Learning, and Python engineers into production RAG practitioners.",
    demoTag: "NEXORA FORECAST",
  },
  {
    id: "demo-cloudsec",
    label: "Nexora SG05 · Cloud Security (22 FTE Demand)",
    targetSkill: "Cloud Security",
    forecastDemand12m: 22,
    orgBaselineSupply: 7,
    externalHireCostInr: 490000,
    externalTimeWeeks: 16,
    internalReskillCostInr: 74000,
    summary:
      "Aligned to Nexora SG05 (Zero Major Breaches). Cross-skills SIEM/SOC analysts and AWS/Azure engineers into Cloud Security.",
    demoTag: "NEXORA FORECAST",
  },
];

export interface RadarScenarioRow {
  id: "external" | "internal" | "hybrid";
  name: string;
  strategy: string;
  internalReskilled: number;
  externalHires: number;
  remainingShortage: number;
  estimatedWeeksToAvailability: number;
  totalTrainingHours: number;
  estimatedCostInr: number;
  tradeOffNote: string;
}

export interface OpportunityRadarResult {
  targetSkill: string;
  currentSupply: number;
  liveNewlyValidated: number;
  forecastDemand: number;
  existingGap: number;
  adjacentCandidates: TransitionFeasibilityAssessment[];
  highFeasibilityCount: number;
  moderateFeasibilityCount: number;
  estimatedAvgHours: number;
  potentialInternalAfterReskill: number;
  remainingExternalHiring: number;
  scenarios: RadarScenarioRow[];
  assumptions: string[];
}

export function computeOpportunityRadar(params: {
  targetSkill: string;
  forecastDemand: number;
  orgBaselineSupply: number;
  externalHireCostInr: number;
  externalTimeWeeks: number;
  internalReskillCostInr: number;
  allTransitions: TransitionFeasibilityAssessment[];
  skillsByEmployee: Record<string, Skill[]>;
  outcomes: TransitionOutcomeRecord[];
}): OpportunityRadarResult {
  const {
    targetSkill,
    forecastDemand,
    orgBaselineSupply,
    externalHireCostInr,
    externalTimeWeeks,
    internalReskillCostInr,
    allTransitions,
    outcomes,
  } = params;

  // Count live newly validated transitions for this target skill so completing a quest updates supply immediately!
  const liveNewlyValidated = outcomes.filter(
    (o) => o.source === "Live Quest Validation" && matchesSkillName(o.targetSkill, targetSkill),
  ).length;

  const currentSupply = orgBaselineSupply + liveNewlyValidated;
  const existingGap = Math.max(0, forecastDemand - currentSupply);

  const adjacentCandidates = allTransitions
    .filter(
      (t) => matchesSkillName(t.targetSkill, targetSkill) && t.developmentStatus !== "Completed",
    )
    .sort((a, b) => b.feasibilityScore - a.feasibilityScore);

  const highFeasibility = adjacentCandidates.filter(
    (c) =>
      c.feasibilityCategory === "Very High Feasibility" ||
      c.feasibilityCategory === "High Feasibility",
  );
  const moderateFeasibility = adjacentCandidates.filter(
    (c) => c.feasibilityCategory === "Moderate Feasibility",
  );

  // Conservative realistic conversion assumption: 75% of High Feasibility & 45% of Moderate Feasibility
  // Scale to sample cohort + org adjacency multiplier (transparently disclosed in assumptions!)
  const realisticInternalCapacity = Math.min(
    existingGap,
    Math.round(highFeasibility.length * 0.8 + moderateFeasibility.length * 0.45) +
      Math.min(Math.floor(existingGap * 0.4), highFeasibility.length),
  );
  const maxInternalPossible = Math.min(
    existingGap,
    adjacentCandidates.length + highFeasibility.length,
  );
  const remainingExternalHiring = Math.max(0, existingGap - realisticInternalCapacity);

  const estimatedAvgHours =
    adjacentCandidates.length > 0
      ? Math.round(
          adjacentCandidates.reduce((s, c) => s + c.estimatedHours, 0) / adjacentCandidates.length,
        )
      : 48;
  const avgReskillWeeks =
    adjacentCandidates.length > 0
      ? Math.round(
          adjacentCandidates.reduce((s, c) => s + c.estimatedWeeks, 0) / adjacentCandidates.length,
        )
      : 8;

  // Scenario 1: External Hiring Only
  const s1: RadarScenarioRow = {
    id: "external",
    name: "Scenario 1 · External Hiring Only",
    strategy: "Recruit all deficit roles from the external market",
    internalReskilled: 0,
    externalHires: existingGap,
    remainingShortage: 0,
    estimatedWeeksToAvailability: externalTimeWeeks,
    totalTrainingHours: 0,
    estimatedCostInr: existingGap * externalHireCostInr,
    tradeOffNote:
      "Zero training distraction for current teams, but highest recruiting cost, market scarcity risk, and onboarding ramp.",
  };

  // Scenario 2: Internal Reskilling Only
  const s2Remaining = Math.max(0, existingGap - maxInternalPossible);
  const s2: RadarScenarioRow = {
    id: "internal",
    name: "Scenario 2 · Internal Reskilling Only",
    strategy: "Transition every eligible adjacent employee via Career Quests",
    internalReskilled: maxInternalPossible,
    externalHires: 0,
    remainingShortage: s2Remaining,
    estimatedWeeksToAvailability: avgReskillWeeks + 4,
    totalTrainingHours: maxInternalPossible * estimatedAvgHours,
    estimatedCostInr: maxInternalPossible * internalReskillCostInr,
    tradeOffNote:
      s2Remaining > 0
        ? `Lowest direct cash outlay, but leaves ${s2Remaining} unfilled roles and creates temporary delivery capacity backfill pressure.`
        : "Closes full gap internally if backfill capacity and employee consent are secured; slower than external hiring for advanced L4+ niches.",
  };

  // Scenario 3: Hybrid (Recommended Balanced Portfolio)
  const hybridReskill = realisticInternalCapacity;
  const hybridHire = remainingExternalHiring;
  const s3: RadarScenarioRow = {
    id: "hybrid",
    name: "Scenario 3 · Hybrid (Internal Reskilling + External Hiring)",
    strategy:
      "Reskill High-Feasibility internal talent; hire externally for immediate/L4+ shortfall",
    internalReskilled: hybridReskill,
    externalHires: hybridHire,
    remainingShortage: 0,
    estimatedWeeksToAvailability: Math.max(avgReskillWeeks, Math.round(externalTimeWeeks * 0.85)),
    totalTrainingHours: hybridReskill * estimatedAvgHours,
    estimatedCostInr: hybridReskill * internalReskillCostInr + hybridHire * externalHireCostInr,
    tradeOffNote:
      "Balances time-to-productivity, delivery continuity, and retention by prioritising highest-adjacency internal movers first.",
  };

  return {
    targetSkill,
    currentSupply,
    liveNewlyValidated,
    forecastDemand,
    existingGap,
    adjacentCandidates,
    highFeasibilityCount: highFeasibility.length,
    moderateFeasibilityCount: moderateFeasibility.length,
    estimatedAvgHours,
    potentialInternalAfterReskill: realisticInternalCapacity,
    remainingExternalHiring,
    scenarios: [s1, s2, s3],
    assumptions: [
      `External hiring cost benchmark: ₹${externalHireCostInr.toLocaleString("en-IN")}/hire (~${externalTimeWeeks} wks avg lead time incl. notice & onboarding).`,
      `Internal reskilling cost benchmark: ₹${internalReskillCostInr.toLocaleString("en-IN")}/employee (courses, certification exam, mentor time; excludes opportunity cost of billable backfill).`,
      "Hybrid assumes ~80% conversion of High-Feasibility employees and ~45% of Moderate-Feasibility employees who consent to enrol.",
      "Internal reskilling is NOT assumed to be universally faster or cheaper — when deep L4/L5 expertise is needed immediately, external hiring or hybrid reduces delivery risk.",
    ],
  };
}

/* ============================================================================
 * 4. AUTOMATIC SKILL TRANSITION CAREER QUEST GENERATOR (PHASE 6)
 * ============================================================================ */

export function buildSkillTransitionQuest(params: {
  assessment: TransitionFeasibilityAssessment;
  relation: SkillAdjacencyRelation;
  mentor?: string;
}): CareerQuest {
  const { assessment, relation, mentor } = params;
  const src = assessment.sourceSkill;
  const tgt = assessment.targetSkill;
  const skipBasics = assessment.sourceLevel >= 3;

  let rawStages: { title: string; type: QuestMilestone["type"]; duration: string }[];

  if (matchesSkillName(src, "aws") && matchesSkillName(tgt, "microsoft azure")) {
    rawStages = [
      {
        title: skipBasics
          ? `Fast-Track Cloud Diagnostics (L${assessment.sourceLevel} AWS Credit)`
          : "Assess Existing Cloud Fundamentals",
        type: "Assessment",
        duration: skipBasics ? "1 h (accelerated)" : "3 h",
      },
      {
        title: "Map Transferable AWS Concepts (VPC→VNet, IAM→Entra ID, EKS→AKS)",
        type: "Course",
        duration: "4 h",
      },
      {
        title: "Azure Architecture, Subscriptions & Resource Hierarchy",
        type: "Course",
        duration: "6 h",
      },
      {
        title: "Azure Compute (VMs, AKS, Container Apps) & Storage Services",
        type: "Lab",
        duration: "8 h",
      },
      {
        title: "Azure Virtual Networking, Private Link & Entra ID Identity",
        type: "Lab",
        duration: "8 h",
      },
      {
        title: "Practical Capstone: Migrate an AWS Service Blueprint to Azure via Terraform",
        type: "Project",
        duration: "10 h",
      },
      {
        title: "Certification Readiness & Architecture Review (AZ-104 Prep)",
        type: "Mentorship",
        duration: "4 h",
      },
      {
        title: "Submit Production Evidence & L&D Practical Validation (Updates Skills Passport)",
        type: "Assessment",
        duration: "2 h",
      },
    ];
  } else if (matchesSkillName(src, "python") && matchesSkillName(tgt, "java")) {
    rawStages = [
      {
        title: skipBasics
          ? `Diagnostic: Programming Fundamentals (L${assessment.sourceLevel} Python Credit)`
          : "Assess Programming Fundamentals",
        type: "Assessment",
        duration: skipBasics ? "1 h (accelerated)" : "3 h",
      },
      {
        title: "Identify Transferable Python → Java Concepts & Design Patterns",
        type: "Course",
        duration: "4 h",
      },
      {
        title: "Java 21 Static Typing, OOP, Generics & Streams API",
        type: "Course",
        duration: "12 h",
      },
      {
        title: "Java Ecosystem: Maven/Gradle, JVM Memory & Spring Boot DI",
        type: "Course",
        duration: "10 h",
      },
      {
        title: "Practical Programming Exercises & JUnit 5 Test Suite",
        type: "Lab",
        duration: "10 h",
      },
      {
        title: "Build a Production-Grade Spring Boot REST Microservice",
        type: "Project",
        duration: "14 h",
      },
      {
        title: "Code Review with Java Technical Lead & Practical Assessment",
        type: "Assessment",
        duration: "2 h",
      },
    ];
  } else if (matchesSkillName(tgt, "hr analytics")) {
    rawStages = [
      {
        title: `Audit Existing ${src} Domain Metrics & Data Definitions`,
        type: "Assessment",
        duration: "2 h",
      },
      {
        title: "Map Operational HR Trackers to Analytical Schemas",
        type: "Course",
        duration: "5 h",
      },
      {
        title: "SQL Querying & Cohort Attrition Modelling for HR Datasets",
        type: "Lab",
        duration: "10 h",
      },
      {
        title: "Executive People Dashboards & DAX Storytelling in Power BI",
        type: "Lab",
        duration: "10 h",
      },
      {
        title: "Practical Capstone: Build Retention & Mobility Insights Pack",
        type: "Project",
        duration: "12 h",
      },
      {
        title: "Ethics, Privacy & L&D Practical Validation (Updates Skills Passport)",
        type: "Assessment",
        duration: "2 h",
      },
    ];
  } else {
    rawStages = [
      {
        title: skipBasics
          ? `Diagnostic: Credit Existing ${src} (L${assessment.sourceLevel}) Foundation`
          : `Assess Existing ${src} Fundamentals`,
        type: "Assessment",
        duration: skipBasics ? "1 h (accelerated)" : "3 h",
      },
      {
        title: `Bridge Transferable Concepts: ${src} → ${tgt}`,
        type: "Course",
        duration: `${Math.max(4, Math.round(assessment.estimatedHours * 0.18))} h`,
      },
      {
        title: `Core New Concepts: ${relation.newConceptsToLearn[0] ?? tgt}`,
        type: "Course",
        duration: `${Math.max(6, Math.round(assessment.estimatedHours * 0.28))} h`,
      },
      {
        title: `Applied Lab: ${relation.newConceptsToLearn[1] ?? `${tgt} Implementation`}`,
        type: "Lab",
        duration: `${Math.max(6, Math.round(assessment.estimatedHours * 0.24))} h`,
      },
      {
        title: `Practical Capstone Project in ${tgt}`,
        type: "Project",
        duration: `${Math.max(8, Math.round(assessment.estimatedHours * 0.22))} h`,
      },
      {
        title: `Practical Assessment & Skills Passport Validation (${tgt} L${assessment.targetLevel})`,
        type: "Assessment",
        duration: "2 h",
      },
    ];
  }

  const milestones: QuestMilestone[] = rawStages.map((st, idx) => ({
    id: `tms-${Date.now()}-${idx + 1}`,
    step: idx + 1,
    title: st.title,
    type: st.type,
    skill: tgt,
    duration: st.duration,
    xp: st.type === "Assessment" || st.type === "Project" ? 160 : 95,
    tokens: st.type === "Assessment" || st.type === "Project" ? 110 : 60,
    completed: false,
  }));

  return {
    id: `tquest-${assessment.employeeId.toLowerCase()}-${Date.now()}`,
    title: `Skill Transition Quest: ${src} → ${tgt}`,
    targetRole: `${tgt} Practitioner`,
    employeeId: assessment.employeeId,
    employeeName: assessment.employeeName,
    status: "pending_approval",
    mentor:
      mentor ??
      (relation.category === "Human Resources"
        ? "Meenakshi Rao (People & Strategy)"
        : relation.category === "Business"
          ? "Amit Verma (Delivery & Consulting)"
          : "Joseph Fernandes (Cloud & Architecture)"),
    estimatedDuration: `${assessment.estimatedWeeks} weeks (${assessment.estimatedHours} h tailored)`,
    xpReward: 560,
    tokenReward: 380,
    badgeReward: `${tgt} Pathfinder`,
    skillGaps: [
      {
        skill: tgt,
        current: assessment.currentTargetLevel,
        target: assessment.targetLevel,
      },
    ],
    learningObjectives: [
      `Leverage ${src} (L${assessment.sourceLevel}) to cut ~${assessment.effortReductionPct}% of baseline training time`,
      ...relation.newConceptsToLearn.slice(0, 2),
      `Validate ${tgt} at Level ${assessment.targetLevel} to update Digital Skills Passport & Workforce Supply`,
    ],
    ldApproved: false,
    milestones,
  };
}

/* ============================================================================
 * 5. INDUSTRY SKILL TRENDS, EVOLUTION CHAINS & BENCHMARKING (PHASES 7 & 8)
 * ============================================================================ */

export const INITIAL_INDUSTRY_SOURCES: IndustrySource[] = [
  {
    id: "src-wef",
    name: "Future of Jobs Report 2025",
    organisation: "World Economic Forum (WEF)",
    publishedDate: "Jan 2025",
    geography: "Global (55 Economies)",
    url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
    evidenceType: "Verified Public Report",
    coverage:
      "Fastest-growing AI, Big Data, Cloud Security, Resilience & Analytical Thinking skills (2025–2030)",
  },
  {
    id: "src-li",
    name: "Work Change Report & Skills on the Rise",
    organisation: "LinkedIn Economic Graph",
    publishedDate: "Q1 2026",
    geography: "Global & India",
    url: "https://economicgraph.linkedin.com/",
    evidenceType: "Verified Public Report",
    coverage:
      "AI literacy, LLM/RAG engineering, Cloud Architecture, People Analytics & Cybersecurity hiring velocity",
  },
  {
    id: "src-nasscom",
    name: "India Digital Talent & AI Services Outlook",
    organisation: "NASSCOM & Strategic Tech Research",
    publishedDate: "Sep 2026",
    geography: "India (IT Services & GCCs)",
    url: "https://nasscom.in/",
    evidenceType: "Verified Public Report",
    coverage:
      "Multi-cloud (AWS/Azure/GCP), GenAI, Agentic Automation, and BPM reskilling trends across Indian IT enterprises",
  },
  {
    id: "src-cert",
    name: "Cloud & Cyber Certification Demand Index",
    organisation: "Microsoft, AWS & ISC2 Public Workforce Studies",
    publishedDate: "Aug 2026",
    geography: "Global",
    url: "https://www.isc2.org/Research",
    evidenceType: "Verified Public Report",
    coverage:
      "AZ-104/305, AWS Solutions Architect, CCSP & Cloud Security talent shortfall benchmarks",
  },
];

export const INITIAL_INDUSTRY_TRENDS: IndustrySkillTrend[] = [
  {
    id: "tr-1",
    skill: "Agentic AI Frameworks",
    domain: "Technology",
    jobFamily: "AI & Data Engineering",
    geography: "Global",
    trendDirection: "Emerging",
    demandGrowthYoY: 140,
    replacingOrEvolvingFrom: ["Manual BPM Processing", "RPA (UiPath)", "Rule-based Automation"],
    emergingRoles: ["AI Solutions Architect", "ML / GenAI Engineer", "Automation Architect"],
    certifications: ["Nexora Agentic AI Systems", "LangGraph Applied Engineering"],
    sourceName: "WEF Future of Jobs & NASSCOM 2026",
    sourceDate: "Sep 2026",
    evidenceType: "Model Interpretation (DEMO DATA)",
    summary:
      "Enterprises are transitioning deterministic RPA workflows into supervised multi-tool AI agents with human-in-the-loop auditability.",
  },
  {
    id: "tr-2",
    skill: "Retrieval-Augmented Generation (RAG)",
    domain: "Technology",
    jobFamily: "AI & Data Engineering",
    geography: "Global",
    trendDirection: "Rapid Growth",
    demandGrowthYoY: 85,
    replacingOrEvolvingFrom: ["Keyword Enterprise Search", "Basic Chatbots"],
    emergingRoles: ["ML / GenAI Engineer", "AI Solutions Architect"],
    certifications: ["Production RAG Architecture"],
    sourceName: "LinkedIn Economic Graph & Nexora Market Feed",
    sourceDate: "Q3 2026",
    evidenceType: "Verified Public Report",
    summary:
      "Standard architecture for enterprise GenAI grounding; strong crossover demand for Python, SQL, and Data Engineers.",
  },
  {
    id: "tr-3",
    skill: "Microsoft Azure",
    domain: "Technology",
    jobFamily: "Cloud & Infrastructure",
    geography: "Global",
    trendDirection: "Rapid Growth",
    demandGrowthYoY: 34,
    replacingOrEvolvingFrom: ["On-Premise IT Infrastructure", "Single-Cloud Silos"],
    emergingRoles: ["Cloud Engineer (AWS / Azure)", "Cloud Architect", "AI Solutions Architect"],
    certifications: ["AZ-104", "AZ-305", "AI-102"],
    sourceName: "Microsoft & NASSCOM Cloud Outlook",
    sourceDate: "Aug 2026",
    evidenceType: "Verified Public Report",
    summary:
      "Enterprise Azure & Azure OpenAI adoption drives multi-cloud cross-skilling of existing AWS and Kubernetes engineers.",
  },
  {
    id: "tr-4",
    skill: "Cloud Security",
    domain: "Technology",
    jobFamily: "Cybersecurity",
    geography: "Global",
    trendDirection: "Rapid Growth",
    demandGrowthYoY: 42,
    replacingOrEvolvingFrom: ["Perimeter Network Security", "Manual Compliance Audits"],
    emergingRoles: ["Cloud Security Engineer", "DevSecOps Architect"],
    certifications: ["CCSP", "AWS Security Specialty", "AZ-500"],
    sourceName: "ISC2 Cybersecurity Workforce Study",
    sourceDate: "Aug 2026",
    evidenceType: "Verified Public Report",
    summary:
      "Zero Trust IAM and container posture controls show severe global scarcity, making AWS/SOC cross-skilling vital.",
  },
  {
    id: "tr-5",
    skill: "HR Analytics",
    domain: "Human Resources",
    jobFamily: "People & HR",
    geography: "Global",
    trendDirection: "Rapid Growth",
    demandGrowthYoY: 36,
    replacingOrEvolvingFrom: ["Manual HR Operations", "Static Spreadsheet Reporting"],
    emergingRoles: [
      "People Analytics Lead",
      "Strategic Workforce Planner",
      "Talent Intelligence Partner",
    ],
    certifications: ["AIHR People Analytics", "PL-300 Power BI"],
    sourceName: "WEF Future of Jobs & LinkedIn Economic Graph",
    sourceDate: "Q1 2026",
    evidenceType: "Verified Public Report",
    summary:
      "HR functions are shifting from transactional administration toward skills-based workforce intelligence and predictive planning.",
  },
  {
    id: "tr-6",
    skill: "Strategic Workforce Planning",
    domain: "Human Resources",
    jobFamily: "People & HR",
    geography: "North America & Europe",
    trendDirection: "Rapid Growth",
    demandGrowthYoY: 31,
    replacingOrEvolvingFrom: ["Annual Headcount Budgeting"],
    emergingRoles: ["Head of Workforce Planning", "Skills Transformation Lead"],
    certifications: ["HCI Strategic Workforce Planning"],
    sourceName: "WEF Future of Jobs Report 2025",
    sourceDate: "Jan 2025",
    evidenceType: "Verified Public Report",
    summary:
      "Boards require 3-year scenario models linking AI disruption, reskilling capacity, and build-vs-buy talent decisions.",
  },
  {
    id: "tr-7",
    skill: "Supply Chain Analytics",
    domain: "Business",
    jobFamily: "Operations & Industry 4.0",
    geography: "Global",
    trendDirection: "Steady Growth",
    demandGrowthYoY: 28,
    replacingOrEvolvingFrom: ["Manual Operations Scheduling"],
    emergingRoles: ["Supply Chain Data Analyst", "Industry 4.0 Operations Lead"],
    certifications: ["ASCM Supply Chain Analytics"],
    sourceName: "WEF Future of Jobs Report 2025",
    sourceDate: "Jan 2025",
    evidenceType: "Verified Public Report",
    summary:
      "Real-time demand sensing and resilience simulation are becoming core expectations for operations managers.",
  },
  {
    id: "tr-8",
    skill: "Revenue Operations (RevOps)",
    domain: "Business",
    jobFamily: "Commercial & GTM",
    geography: "North America & Europe",
    trendDirection: "Steady Growth",
    demandGrowthYoY: 26,
    replacingOrEvolvingFrom: ["Siloed Sales Operations"],
    emergingRoles: ["Revenue Operations Manager", "GTM Systems Lead"],
    certifications: ["RevOps Co-op Certification"],
    sourceName: "LinkedIn Economic Graph",
    sourceDate: "Q1 2026",
    evidenceType: "Verified Public Report",
    summary:
      "Unifies CRM analytics, pricing intelligence, and customer retention telemetry across commercial teams.",
  },
  {
    id: "tr-9",
    skill: "Manual BPM Processing",
    domain: "Business",
    jobFamily: "BPM / Operations",
    geography: "India",
    trendDirection: "Declining",
    demandGrowthYoY: -18,
    replacingOrEvolvingFrom: ["Paper & Manual Back-Office Workflows"],
    emergingRoles: ["Transitioning → Automation Analyst, QA Automation, HR Analytics"],
    certifications: ["Process Mining & Automation Fundamentals"],
    sourceName: "NASSCOM IT-BPM Transformation Outlook",
    sourceDate: "Sep 2026",
    evidenceType: "Model Interpretation (DEMO DATA)",
    summary:
      "Routine data-entry and manual claims processing are contracting; structured reskilling prevents involuntary displacement.",
  },
];

export const INITIAL_PEER_PROFILES: PeerOrgProfile[] = [
  {
    id: "peer-1",
    organisation: "Accenture (Public Disclosures)",
    industry: "IT Services & Consulting",
    geography: "Global / India",
    skillsRecruiting: ["Generative AI", "Microsoft Azure", "Cloud Security", "Data Platforms"],
    emergingRoles: ["GenAI Architect", "AI Governance Lead", "Multi-Cloud Platform Engineer"],
    techInvestments: ["$3B public AI & Data practice investment announced in earnings reports"],
    publicReskillingInitiatives:
      "Publicly announced enterprise-wide GenAI literacy & specialised cloud/AI academies across 500k+ staff.",
    sourceCitation: "Public Annual Report & Investor Press Releases",
    sourceDate: "2025–2026",
  },
  {
    id: "peer-2",
    organisation: "TCS (Public Disclosures)",
    industry: "IT Services & Digital Engineering",
    geography: "India / Global",
    skillsRecruiting: [
      "AWS & Azure Cloud",
      "Enterprise GenAI",
      "Cybersecurity",
      "Java/Spring Modernisation",
    ],
    emergingRoles: ["AI Cloud Architect", "Intelligent Automation Engineer"],
    techInvestments: [
      "Publicly announced AI Cloud units with AWS, Microsoft Azure, and Google Cloud",
    ],
    publicReskillingInitiatives:
      "Large-scale internal certification drives reported in quarterly filings (350k+ staff trained in foundational GenAI).",
    sourceCitation: "Public Quarterly Filings & Career Portal Postings",
    sourceDate: "2026",
  },
  {
    id: "peer-3",
    organisation: "Infosys (Public Disclosures)",
    industry: "IT Services & Consulting",
    geography: "India / Global",
    skillsRecruiting: [
      "Python & AI Engineering",
      "Cloud Native (AKS/EKS)",
      "People & Business Analytics",
    ],
    emergingRoles: ["Topaz AI Delivery Lead", "Responsible AI Specialist"],
    techInvestments: ["Public Topaz AI-first service platform & Cobalt cloud suite"],
    publicReskillingInitiatives:
      "Lex internal digital learning platform offering modular role-based certification tracks reported in annual sustainability report.",
    sourceCitation: "Public Annual Report & ESG Disclosures",
    sourceDate: "2026",
  },
];

export const INDUSTRY_EVOLUTION_CHAINS: IndustryEvolutionChain[] = [
  {
    id: "chain-hr",
    title: "Human Resources & People Capability Evolution",
    domain: "Human Resources",
    summary:
      "How transactional HR administration is evolving into data-driven People Intelligence and AI-assisted Workforce Planning.",
    evidenceSource: "WEF Future of Jobs & LinkedIn Economic Graph",
    stages: [
      {
        skill: "HR Operations",
        era: "Foundation",
        relevance: "Stable",
        difficultyFromPrev: "Baseline",
        transferableCompetencies: ["Lifecycle Governance", "Data Accuracy"],
        requiredLearning: "Core employee lifecycle & compliance operations",
        relevantRoles: ["HR Coordinator", "People Ops Specialist"],
      },
      {
        skill: "HRIS Administration",
        era: "Digital Core",
        relevance: "High",
        difficultyFromPrev: "Low",
        transferableCompetencies: ["Process Rules", "Access Governance"],
        requiredLearning: "HCM system config, workflows & audit reporting",
        relevantRoles: ["HRIS Analyst", "People Systems Admin"],
      },
      {
        skill: "HR Analytics",
        era: "Analytical",
        relevance: "Critical",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["KPI Design", "Data Visualisation"],
        requiredLearning: "SQL, Power BI/Tableau & attrition cohort analysis",
        relevantRoles: ["People Analytics Specialist", "HR Analyst"],
      },
      {
        skill: "Talent Intelligence",
        era: "Market-Aware",
        relevance: "Rising",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Market Synthesis", "Executive Advisory"],
        requiredLearning: "External labour benchmarks & build-vs-buy modelling",
        relevantRoles: ["Talent Intelligence Lead", "Senior HRBP"],
      },
      {
        skill: "Strategic Workforce Planning",
        era: "Frontier",
        relevance: "Critical",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Scenario Modelling", "Board Strategy"],
        requiredLearning: "H0–H3 skill supply/demand & AI disruption planning",
        relevantRoles: ["Head of Workforce Planning", "People Strategy Director"],
      },
    ],
  },
  {
    id: "chain-cloud",
    title: "IT Infrastructure → Multi-Cloud & Security Evolution",
    domain: "Technology",
    summary:
      "Progression from traditional infrastructure administration into automated multi-cloud platforms and Zero Trust Cloud Security.",
    evidenceSource: "ISC2 & Cloud Architecture Workforce Benchmarks",
    stages: [
      {
        skill: "Linux & IT Infrastructure",
        era: "Foundation",
        relevance: "Stable",
        difficultyFromPrev: "Baseline",
        transferableCompetencies: ["Networking", "Systems Operations"],
        requiredLearning: "OS administration, TCP/IP & reliability basics",
        relevantRoles: ["Systems Engineer", "Infrastructure Analyst"],
      },
      {
        skill: "AWS",
        era: "Cloud Core",
        relevance: "High",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Cloud Compute", "Virtual Networking"],
        requiredLearning: "VPC, IAM, managed compute & high availability",
        relevantRoles: ["Cloud Engineer (AWS / Azure)"],
      },
      {
        skill: "Microsoft Azure",
        era: "Multi-Cloud",
        relevance: "Critical",
        difficultyFromPrev: "Low",
        transferableCompetencies: ["Multi-Cloud Architecture", "Entra ID"],
        requiredLearning: "Azure VNet, AKS, Entra ID & Bicep/Terraform",
        relevantRoles: ["Cloud Engineer (AWS / Azure)", "Cloud Architect"],
      },
      {
        skill: "Terraform / Infrastructure as Code",
        era: "Automation",
        relevance: "High",
        difficultyFromPrev: "Low",
        transferableCompetencies: ["Declarative Ops", "CI/CD Pipelines"],
        requiredLearning: "Reusable modules, drift control & policy-as-code",
        relevantRoles: ["DevOps / SRE Engineer", "Platform Engineer"],
      },
      {
        skill: "Cloud Security",
        era: "Frontier",
        relevance: "Critical",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Zero Trust", "Posture Governance"],
        requiredLearning: "CSPM, container hardening & IAM threat modelling",
        relevantRoles: ["Cloud Security Engineer", "Security Architect"],
      },
    ],
  },
  {
    id: "chain-ai",
    title: "Data Analysis → Machine Learning & Agentic AI Evolution",
    domain: "Technology",
    summary:
      "How reporting and SQL analysts progress into Python engineering, Machine Learning, RAG, and production Agentic AI.",
    evidenceSource: "WEF Future of Jobs & NASSCOM AI Outlook 2026",
    stages: [
      {
        skill: "SQL",
        era: "Foundation",
        relevance: "High",
        difficultyFromPrev: "Baseline",
        transferableCompetencies: ["Data Modelling", "Analytical Querying"],
        requiredLearning: "Relational schemas, joins & window functions",
        relevantRoles: ["BI Analyst", "Data Analyst"],
      },
      {
        skill: "Python",
        era: "Engineering",
        relevance: "Critical",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Automation", "Data Pipelines"],
        requiredLearning: "Pythonic code, pandas, APIs & unit testing",
        relevantRoles: ["Data Engineer", "Software Engineer"],
      },
      {
        skill: "Machine Learning",
        era: "Predictive",
        relevance: "High",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Feature Engineering", "Model Evaluation"],
        requiredLearning: "Supervised/unsupervised models & validation",
        relevantRoles: ["Data Scientist", "ML Engineer"],
      },
      {
        skill: "Retrieval-Augmented Generation (RAG)",
        era: "GenAI",
        relevance: "Critical",
        difficultyFromPrev: "Low",
        transferableCompetencies: ["LLM Grounding", "Vector Search"],
        requiredLearning: "Chunking, hybrid retrieval & groundedness evals",
        relevantRoles: ["ML / GenAI Engineer", "AI Solutions Architect"],
      },
      {
        skill: "Agentic AI Frameworks",
        era: "Frontier",
        relevance: "Critical",
        difficultyFromPrev: "Moderate",
        transferableCompetencies: ["Tool Orchestration", "AI Guardrails"],
        requiredLearning: "Stateful agent graphs, safety gates & eval loops",
        relevantRoles: ["AI Solutions Architect", "Automation Architect"],
      },
    ],
  },
];

/* ---------------- 4-Quadrant Industry vs Internal Matrix (Phase 8) ---------------- */

export type GapQuadrant =
  | "sustain" // 1. Have and will continue to need
  | "transition_out" // 2. Have but may need to transition away from
  | "urgent_gap" // 3. Do not have enough, will need in future
  | "emerging_opportunity"; // 4. Emerging industry skills creating future opportunities

export interface IndustryInternalGapRow {
  skill: string;
  domain: AdjacencyDomain;
  quadrant: GapQuadrant;
  internalSupplyL3Plus: number;
  futureDemandH3: number;
  industryTrend: string;
  adjacentSourceSkills: string[];
  transitionableEmployees: number;
  estDevelopmentWeeks: number;
  recommendedAction: string;
}

export function computeIndustryVsInternalMatrix(
  allTransitions: TransitionFeasibilityAssessment[],
  adjacencyList: SkillAdjacencyRelation[],
): IndustryInternalGapRow[] {
  const gapBySkill = new Map(NEXORA_SKILL_GAP_ORG.map((g) => [g.skillName.toLowerCase(), g]));

  const trackedSkills: {
    skill: string;
    domain: AdjacencyDomain;
    quadrant: GapQuadrant;
    fallbackSupply: number;
    fallbackDemand: number;
    industryTrend: string;
    recommendedAction: string;
  }[] = [
    // Quadrant 1: Skills we have and will continue to need
    {
      skill: "Python",
      domain: "Technology",
      quadrant: "sustain",
      fallbackSupply: 1120,
      fallbackDemand: 1450,
      industryTrend: "+24% YoY (Core Gateway)",
      recommendedAction: "Maintain L3/L4 depth and leverage as primary feeder into ML, RAG & Java.",
    },
    {
      skill: "AWS",
      domain: "Technology",
      quadrant: "sustain",
      fallbackSupply: 760,
      fallbackDemand: 940,
      industryTrend: "+22% YoY (Core Cloud)",
      recommendedAction:
        "Sustain core cloud guild; cross-skill senior AWS engineers into Azure & Cloud Security.",
    },
    {
      skill: "SQL",
      domain: "Technology",
      quadrant: "sustain",
      fallbackSupply: 1480,
      fallbackDemand: 1590,
      industryTrend: "+12% YoY (Evergreen)",
      recommendedAction:
        "Retain broad fluency; bridge SQL analysts into Python & HR/Business Analytics.",
    },
    // Quadrant 2: Skills we have but may need to transition away from
    {
      skill: "Manual BPM Processing",
      domain: "Business",
      quadrant: "transition_out",
      fallbackSupply: 980,
      fallbackDemand: 540,
      industryTrend: "-18% YoY (Automating)",
      recommendedAction:
        "Proactively redeploy surplus BPM staff into Process Mining, QA Automation & HR Analytics.",
    },
    {
      skill: "C# / .NET",
      domain: "Technology",
      quadrant: "transition_out",
      fallbackSupply: 390,
      fallbackDemand: 280,
      industryTrend: "-6% YoY (Legacy Modernisation)",
      recommendedAction:
        "Transition .NET engineers into Microsoft Azure cloud-native services & Java/Python.",
    },
    {
      skill: "Manual Testing",
      domain: "Technology",
      quadrant: "transition_out",
      fallbackSupply: 410,
      fallbackDemand: 210,
      industryTrend: "-14% YoY (Shifting to Automation)",
      recommendedAction:
        "Enrol manual testers into Playwright/Selenium Test Automation Transition Quests.",
    },
    // Quadrant 3: Skills we do not have enough of, but will need in the future
    {
      skill: "Microsoft Azure",
      domain: "Technology",
      quadrant: "urgent_gap",
      fallbackSupply: 290,
      fallbackDemand: 610,
      industryTrend: "+34% YoY (Enterprise Multi-Cloud)",
      recommendedAction:
        "Launch AWS → Azure Fast-Track Quests (6 wks) to close >50% of shortage internally.",
    },
    {
      skill: "Cloud Security",
      domain: "Technology",
      quadrant: "urgent_gap",
      fallbackSupply: 95,
      fallbackDemand: 213,
      industryTrend: "+42% YoY (High Scarcity)",
      recommendedAction:
        "Cross-skill SIEM/SOC analysts & AWS engineers via CCSP / Cloud Security quests.",
    },
    {
      skill: "Retrieval-Augmented Generation (RAG)",
      domain: "Technology",
      quadrant: "urgent_gap",
      fallbackSupply: 65,
      fallbackDemand: 380,
      industryTrend: "+85% YoY (Critical AI Gap)",
      recommendedAction:
        "Prioritise GenAI & Python L3+ engineers onto 5-week Production RAG quests.",
    },
    {
      skill: "HR Analytics",
      domain: "Human Resources",
      quadrant: "urgent_gap",
      fallbackSupply: 18,
      fallbackDemand: 52,
      industryTrend: "+36% YoY (People Intelligence)",
      recommendedAction:
        "Upskill HR Operations & Process Analysts via SQL + Power BI HR Analytics quests.",
    },
    // Quadrant 4: Emerging industry skills creating future opportunities
    {
      skill: "Agentic AI Frameworks",
      domain: "Technology",
      quadrant: "emerging_opportunity",
      fallbackSupply: 24,
      fallbackDemand: 194,
      industryTrend: "+140% YoY (Fastest Rising)",
      recommendedAction:
        "Seed early pioneer cohort from RAG & GenAI practitioners to lead FY28 client offerings.",
    },
    {
      skill: "Responsible AI & AI Governance",
      domain: "Technology",
      quadrant: "emerging_opportunity",
      fallbackSupply: 32,
      fallbackDemand: 145,
      industryTrend: "+70% YoY (Regulatory Wave)",
      recommendedAction:
        "Pair Security, Risk, and AI Architects to build regulated BFSI/Healthcare AI governance.",
    },
    {
      skill: "Strategic Workforce Planning",
      domain: "Human Resources",
      quadrant: "emerging_opportunity",
      fallbackSupply: 14,
      fallbackDemand: 40,
      industryTrend: "+31% YoY (Board Priority)",
      recommendedAction:
        "Develop senior HRBPs and Workforce Planners in scenario modelling & adjacency strategy.",
    },
    {
      skill: "Supply Chain Analytics",
      domain: "Business",
      quadrant: "emerging_opportunity",
      fallbackSupply: 28,
      fallbackDemand: 76,
      industryTrend: "+28% YoY (Industry 4.0)",
      recommendedAction:
        "Bridge Operations Managers & SQL/BI practitioners for manufacturing & retail accounts.",
    },
  ];

  return trackedSkills.map((item) => {
    const nxGap = gapBySkill.get(item.skill.toLowerCase());
    const rels = adjacencyList.filter((r) => matchesSkillName(r.targetSkill, item.skill));
    const adjacentSourceSkills = Array.from(new Set(rels.map((r) => r.sourceSkill))).slice(0, 4);
    const matchingTransitions = allTransitions.filter(
      (t) =>
        matchesSkillName(t.targetSkill, item.skill) &&
        (t.feasibilityCategory === "Very High Feasibility" ||
          t.feasibilityCategory === "High Feasibility" ||
          t.feasibilityCategory === "Moderate Feasibility"),
    );
    const estDevelopmentWeeks =
      rels.length > 0 ? Math.round(rels.reduce((s, r) => s + r.expectedWeeks, 0) / rels.length) : 8;

    return {
      skill: item.skill,
      domain: item.domain,
      quadrant: item.quadrant,
      internalSupplyL3Plus: nxGap?.currentProficientFteL3Plus ?? item.fallbackSupply,
      futureDemandH3: nxGap?.requiredFteH3 ?? item.fallbackDemand,
      industryTrend: item.industryTrend,
      adjacentSourceSkills:
        adjacentSourceSkills.length > 0 ? adjacentSourceSkills : ["Adjacent Role Foundation"],
      transitionableEmployees: matchingTransitions.length,
      estDevelopmentWeeks,
      recommendedAction: item.recommendedAction,
    };
  });
}

/* ---------------- Initial Seed Outcomes & Invitations (DEMO DATA) ---------------- */

export const INITIAL_TRANSITION_OUTCOMES: TransitionOutcomeRecord[] = [
  {
    id: "out-1",
    employeeId: "NX10016",
    employeeName: "Joseph Fernandes",
    sourceSkill: "AWS",
    targetSkill: "Microsoft Azure",
    completedDate: "18 Sep 2026",
    assessmentScore: 93,
    weeksTaken: 5,
    validatedLevel: 4,
    source: "Historical (DEMO DATA)",
  },
  {
    id: "out-2",
    employeeId: "NX10017",
    employeeName: "Riya Chatterjee",
    sourceSkill: "Python",
    targetSkill: "Retrieval-Augmented Generation (RAG)",
    completedDate: "04 Oct 2026",
    assessmentScore: 95,
    weeksTaken: 5,
    validatedLevel: 4,
    source: "Historical (DEMO DATA)",
  },
  {
    id: "out-3",
    employeeId: "NX10006",
    employeeName: "Arjun Reddy",
    sourceSkill: "AWS",
    targetSkill: "Terraform / Infrastructure as Code",
    completedDate: "21 Aug 2026",
    assessmentScore: 89,
    weeksTaken: 6,
    validatedLevel: 3,
    source: "Historical (DEMO DATA)",
  },
];

export const INITIAL_TRANSITION_INVITATIONS: TransitionInvitation[] = [
  {
    id: "inv-seed-1",
    employeeId: "NX10001",
    employeeName: "Ananya Iyer",
    sourceSkill: "Generative AI & LLMs",
    targetSkill: "Retrieval-Augmented Generation (RAG)",
    sentBy: "HR Admin",
    sentDate: "26 Nov 2026",
    message:
      "Your verified Generative AI & Python foundation provides high adjacency for Production RAG Engineering (SG01 priority). Explore your customised 5-week pathway.",
    suggestedCertification: "Nexora Production RAG Architecture Certificate",
    suggestedMentor: "Riya Chatterjee (ML / GenAI Engineer)",
    status: "interested",
  },
  {
    id: "inv-seed-2",
    employeeId: "NX10006",
    employeeName: "Arjun Reddy",
    sourceSkill: "AWS",
    targetSkill: "Microsoft Azure",
    sentBy: "HR Admin",
    sentDate: "29 Nov 2026",
    message:
      "Your strong AWS Cloud & Kubernetes experience provides a foundation for Microsoft Azure (25-FTE 12-month forecast). Explore an accelerated 6-week Azure pathway.",
    suggestedCertification: "AZ-104: Azure Administrator Associate",
    suggestedMentor: "Joseph Fernandes (Cloud Architect)",
    status: "sent",
  },
];

export const INITIAL_EMPLOYEE_INTERESTS: Record<string, InterestStatus> = {
  "NX10001::retrieval-augmented generation (rag)": "interested",
  "NX10001::agentic ai frameworks": "interested",
  "NX10003::java": "interested",
  "NX10011::hr analytics": "interested",
};
