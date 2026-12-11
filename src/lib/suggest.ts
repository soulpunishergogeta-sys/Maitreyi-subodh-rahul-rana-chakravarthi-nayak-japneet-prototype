import type { Category } from "./skillverse-data";

export interface Suggestion {
  name: string;
  category: Category;
}

interface Rule extends Suggestion {
  all: RegExp[];
}

const PEOPLE_DATA =
  /attendance|absentee|attrition|headcount|turnover|engagement|workforce|payroll|\bhr\b/;

// Ordered keyword rules standing in for the AI skill extractor in this prototype.
const RULES: Rule[] = [
  {
    name: "Excel Automation",
    category: "Technical",
    all: [/excel|spreadsheet|vba|macro/, /automat|macro|vba/],
  },
  { name: "Data Analysis", category: "Technical", all: [/analy[sz]|trend|insight/] },
  { name: "Dashboard Development", category: "Digital", all: [/dashboard/] },
  {
    name: "HR Analytics",
    category: "Functional",
    all: [PEOPLE_DATA, /analy[sz]|trend|metric|insight/],
  },
  {
    name: "Workforce Reporting",
    category: "Functional",
    all: [PEOPLE_DATA, /report|dashboard|trend/],
  },
  // Nexora Technologies skill taxonomy extractors
  { name: "Java", category: "Technical", all: [/\bjava\b/] },
  { name: "Spring Boot", category: "Technical", all: [/spring ?boot/] },
  { name: "Microservices Architecture", category: "Technical", all: [/microservice|api gateway/] },
  { name: "Python", category: "Technical", all: [/python/] },
  {
    name: "JavaScript / TypeScript",
    category: "Technical",
    all: [/javascript|typescript|\breact\b/],
  },
  { name: "SQL", category: "Technical", all: [/\bsql\b|quer(y|ies)|database|postgres|warehouse/] },
  { name: "AWS", category: "Digital", all: [/\baws\b|eks|lambda|bedrock|s3\b/] },
  { name: "Microsoft Azure", category: "Digital", all: [/\bazure\b|aks\b/] },
  { name: "Kubernetes", category: "Digital", all: [/kubernetes|\bk8s\b|helm/] },
  { name: "Docker", category: "Digital", all: [/docker|container/] },
  {
    name: "Terraform / Infrastructure as Code",
    category: "Digital",
    all: [/terraform|iac\b|infrastructure as code/],
  },
  { name: "CI/CD Pipelines", category: "Digital", all: [/ci\/cd|github actions|jenkins|pipeline/] },
  {
    name: "Data Engineering / ETL",
    category: "Technical",
    all: [/\betl\b|data pipeline|ingestion|airflow/],
  },
  { name: "Apache Spark", category: "Technical", all: [/spark|pyspark/] },
  { name: "Databricks / Lakehouse", category: "Digital", all: [/databricks|lakehouse|delta lake/] },
  {
    name: "Power BI / Data Visualisation",
    category: "Digital",
    all: [/power ?bi|tableau|visuali[sz]/],
  },
  {
    name: "Machine Learning",
    category: "Technical",
    all: [/machine learning|\bml\b|model training|scikit|pytorch/],
  },
  {
    name: "Generative AI & LLMs",
    category: "Emerging",
    all: [/genai|generative ai|\bllm\b|gpt|claude|gemini|foundation model/],
  },
  { name: "Prompt Engineering", category: "Emerging", all: [/prompt/] },
  {
    name: "Retrieval-Augmented Generation (RAG)",
    category: "Emerging",
    all: [/\brag\b|retrieval|vector|embedding/],
  },
  {
    name: "Agentic AI Frameworks",
    category: "Emerging",
    all: [/agentic|ai agent|langgraph|autogen|crewai/],
  },
  { name: "MLOps / LLMOps", category: "Emerging", all: [/mlops|llmops|model registry|drift/] },
  {
    name: "Responsible AI & AI Governance",
    category: "Emerging",
    all: [/responsible ai|ai governance|red.?team|guardrail/],
  },
  { name: "Cloud Security", category: "Technical", all: [/cloud security|iam|cspm|devsecops/] },
  {
    name: "Security Operations (SIEM / SOC)",
    category: "Technical",
    all: [/\bsiem\b|\bsoc\b|threat hunting|splunk|sentinel/],
  },
  { name: "RPA (UiPath)", category: "Technical", all: [/\brpa\b|uipath|bot/] },
  { name: "Agile / Scrum", category: "Functional", all: [/agile|scrum|sprint/] },
  {
    name: "Project Management",
    category: "Functional",
    all: [/project/, /led|manag|coordinat|deliver/],
  },
  { name: "BFSI Domain", category: "Functional", all: [/banking|\bbfsi\b|payment|fintech|helios/] },
  {
    name: "Stakeholder Management",
    category: "Behavioural",
    all: [/stakeholder|leadership team|client sponsor|executive/],
  },
  {
    name: "People Leadership",
    category: "Leadership",
    all: [/mentor|coach|team lead|managed a team/],
  },
];

export function suggestSkills(description: string): Suggestion[] {
  const text = description.toLowerCase();
  if (text.trim().length < 8) return [];
  return RULES.filter((r) => r.all.every((re) => re.test(text))).map(({ name, category }) => ({
    name,
    category,
  }));
}
