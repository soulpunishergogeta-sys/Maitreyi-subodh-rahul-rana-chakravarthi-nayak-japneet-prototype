import {
  NEXORA_CAREER_INTERESTS,
  NEXORA_DATA_QUALITY,
  NEXORA_EMERGING_SKILLS,
  NEXORA_EMPLOYEES,
  NEXORA_EMPLOYEE_SKILLS,
  NEXORA_JOB_DESCRIPTIONS,
  NEXORA_LABOR_MARKET_ROLES,
  NEXORA_LABOR_MARKET_SKILLS,
  NEXORA_LEARNING_CATALOG,
  NEXORA_LEARNING_HISTORY,
  NEXORA_LEARNING_RECS,
  NEXORA_META,
  NEXORA_PLANNING_HORIZONS,
  NEXORA_PROFICIENCY_LEVELS,
  NEXORA_PROFILE_UPDATES,
  NEXORA_PROJECTS,
  NEXORA_PROJECT_CONTRIBUTIONS,
  NEXORA_ROLES,
  NEXORA_ROLE_SKILL_REQS,
  NEXORA_SCENARIO_INPUTS,
  NEXORA_SKILL_GAP_ORG,
  NEXORA_SKILL_TAXONOMY,
  NEXORA_STRATEGIC_GOALS,
  NEXORA_SURVEYS,
  NEXORA_TRANSFERABLE_SKILLS,
  NEXORA_WORKFORCE_DEMAND,
  NEXORA_WORKFORCE_GAP_FORECAST,
  NEXORA_WORKFORCE_SUPPLY,
  NEXORA_WORK_EXPERIENCE,
  type NexoraEmployee,
  type NexoraEmployeeSkill,
  type NexoraSkillDef,
} from "./nexora-dataset";

export {
  NEXORA_CAREER_INTERESTS,
  NEXORA_DATA_QUALITY,
  NEXORA_EMERGING_SKILLS,
  NEXORA_EMPLOYEES,
  NEXORA_EMPLOYEE_SKILLS,
  NEXORA_JOB_DESCRIPTIONS,
  NEXORA_LABOR_MARKET_ROLES,
  NEXORA_LABOR_MARKET_SKILLS,
  NEXORA_LEARNING_CATALOG,
  NEXORA_LEARNING_HISTORY,
  NEXORA_LEARNING_RECS,
  NEXORA_META,
  NEXORA_PLANNING_HORIZONS,
  NEXORA_PROFICIENCY_LEVELS,
  NEXORA_PROFILE_UPDATES,
  NEXORA_PROJECTS,
  NEXORA_PROJECT_CONTRIBUTIONS,
  NEXORA_ROLES,
  NEXORA_ROLE_SKILL_REQS,
  NEXORA_SCENARIO_INPUTS,
  NEXORA_SKILL_GAP_ORG,
  NEXORA_SKILL_TAXONOMY,
  NEXORA_STRATEGIC_GOALS,
  NEXORA_SURVEYS,
  NEXORA_TRANSFERABLE_SKILLS,
  NEXORA_WORKFORCE_DEMAND,
  NEXORA_WORKFORCE_GAP_FORECAST,
  NEXORA_WORKFORCE_SUPPLY,
  NEXORA_WORK_EXPERIENCE,
};

export const CATEGORIES = [
  "Technical",
  "Functional",
  "Behavioural",
  "Leadership",
  "Digital",
  "Emerging",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const VALIDATIONS = [
  "Self-declared",
  "Evidence submitted",
  "Manager verified",
  "Independently assessed",
  "Due for reassessment",
] as const;
export type Validation = (typeof VALIDATIONS)[number];

export const LEVELS = NEXORA_PROFICIENCY_LEVELS.map((p) => ({
  level: p.level,
  name: p.label,
  desc: p.definition,
  evidence: p.typicalEvidence,
  monthsToReach: p.typicalMonthsToReach,
}));

export function levelName(level: number): string {
  return LEVELS[level - 1]?.name ?? "Not started";
}

export const ACQUIRED_VIA = [
  "On the job",
  "Formal training",
  "Certification",
  "Self-learning",
  "Project assignment",
  "Mentoring",
  "Academic study",
] as const;

export interface Skill {
  id: string;
  skillId?: string;
  name: string;
  category: Category;
  level: number;
  selfReportedLevel?: number;
  managerAssessedLevel?: number | null;
  validatedLevel?: number | null;
  validation: Validation;
  validationMethod?: string;
  confidence?: string;
  months: number;
  acquired: string;
  applied: string;
  project: string;
  evidence: string;
  interest: boolean;
  updated: string;
}

/* ---------------- Category & Validation Mappers ---------------- */

export function mapSkillCategory(def?: NexoraSkillDef): Category {
  if (!def) return "Technical";
  if (def.lifecycleStage === "Emerging") return "Emerging";
  if (def.subCategory === "Leadership") return "Leadership";
  if (
    def.subCategory === "Cloud Platforms" ||
    def.subCategory === "Containers & DevOps" ||
    def.skillId === "SK020" ||
    def.skillId === "SK019"
  ) {
    return "Digital";
  }
  if (def.skillCategory === "Functional") return "Functional";
  if (def.skillCategory === "Behavioural") return "Behavioural";
  return "Technical";
}

export function mapValidationStatus(rec: NexoraEmployeeSkill): Validation {
  if (rec.validatedLevel === null || rec.validationMethod === "Not yet validated") {
    return rec.managerAssessedLevel !== null ? "Evidence submitted" : "Self-declared";
  }
  if (rec.validationMethod === "Skills assessment" || rec.validationMethod === "Certification") {
    return "Independently assessed";
  }
  return "Manager verified";
}

function mapAcquiredSource(rec: NexoraEmployeeSkill): string {
  if (rec.validationMethod === "Certification") return "Certification";
  if (rec.validationMethod === "Project evidence") return "Project assignment";
  if (rec.validationMethod === "Skills assessment") return "Formal training";
  if (rec.dataSource.toLowerCase().includes("lms")) return "Formal training";
  return "On the job";
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0] ?? "NX").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

const SKILL_DEF_BY_ID = new Map(NEXORA_SKILL_TAXONOMY.map((s) => [s.skillId, s]));
const EMP_BY_ID = new Map(NEXORA_EMPLOYEES.map((e) => [e.employeeId, e]));
const ROLE_BY_ID = new Map(NEXORA_ROLES.map((r) => [r.roleId, r]));
const JD_BY_ROLE_ID = new Map(NEXORA_JOB_DESCRIPTIONS.map((j) => [j.roleId, j]));
const MARKET_ROLE_BY_ID = new Map(NEXORA_LABOR_MARKET_ROLES.map((m) => [m.roleId, m]));
const MARKET_SKILL_BY_ID = new Map(NEXORA_LABOR_MARKET_SKILLS.map((m) => [m.skillId, m]));
const SKILL_GAP_BY_ID = new Map(NEXORA_SKILL_GAP_ORG.map((g) => [g.skillId, g]));

export function getManagerName(managerId: string): string {
  const found = EMP_BY_ID.get(managerId);
  if (found) return found.fullName;
  if (managerId === "NX00078") return "Suresh Subramaniam (VP BPM Operations)";
  if (managerId === "NX00045") return "Rajeshwari Deshmukh (SVP Delivery)";
  return "Engineering Leadership";
}

/* ---------------- Employee Detail Helpers ---------------- */

export interface RichEmployeeInfo {
  id: string;
  name: string;
  first: string;
  initials: string;
  email: string;
  roleId: string;
  role: string;
  grade: string;
  department: string;
  managerId: string;
  manager: string;
  location: string;
  workMode: string;
  joined: string;
  tenureYears: number;
  totalExperienceYrs: number;
  perfRating: number;
  potentialRating: string;
  billableStatus: string;
  attritionRisk: string;
  currentProjectId: string;
  lastProfileUpdate: string;
  targetRole: string;
  targetRoleId: string;
  careerInterests: string[];
  skillsWantToLearn: string[];
  hoursPerWeekForLearning: number;
}

export function getEmployeeDetail(employeeId: string): RichEmployeeInfo {
  const emp: NexoraEmployee = EMP_BY_ID.get(employeeId) ?? NEXORA_EMPLOYEES[0]!;
  const interests = NEXORA_CAREER_INTERESTS.filter((c) => c.employeeId === emp.employeeId).sort(
    (a, b) => a.preferenceRank - b.preferenceRank,
  );
  const role = ROLE_BY_ID.get(emp.roleId);
  const fallbackTargetId = role?.nextCareerMoveIds[0] ?? "R10";
  const fallbackTargetName = ROLE_BY_ID.get(fallbackTargetId)?.jobTitle ?? "ML / GenAI Engineer";
  const survey = NEXORA_SURVEYS.find((s) => s.employeeId === emp.employeeId);

  const primaryInterest = interests[0];
  const targetRoleId = primaryInterest?.targetRoleId ?? fallbackTargetId;
  const targetRole = primaryInterest?.targetRole ?? fallbackTargetName;

  return {
    id: emp.employeeId,
    name: emp.fullName,
    first: emp.fullName.split(" ")[0] ?? emp.fullName,
    initials: initialsFor(emp.fullName),
    email: emp.workEmail,
    roleId: emp.roleId,
    role: emp.jobTitle,
    grade: emp.grade,
    department: emp.businessUnit,
    managerId: emp.managerId,
    manager: getManagerName(emp.managerId),
    location: emp.location,
    workMode: emp.workMode,
    joined: emp.dateOfJoining,
    tenureYears: emp.tenureYears,
    totalExperienceYrs: emp.totalExperienceYrs,
    perfRating: emp.perfRatingFy26,
    potentialRating: emp.potentialRating,
    billableStatus: emp.billableStatus,
    attritionRisk: emp.attritionRisk,
    currentProjectId: emp.currentProjectId,
    lastProfileUpdate: emp.lastProfileUpdate,
    targetRole,
    targetRoleId,
    careerInterests: interests.length > 0 ? interests.map((i) => i.targetRole) : [targetRole],
    skillsWantToLearn: interests.flatMap((i) => i.skillsWantToLearn),
    hoursPerWeekForLearning: survey?.hoursPerWeekForLearning ?? 4,
  };
}

export function buildSkillsForEmployee(employeeId: string): Skill[] {
  const contribs = NEXORA_PROJECT_CONTRIBUTIONS.filter((c) => c.employeeId === employeeId);
  const interests = NEXORA_CAREER_INTERESTS.filter((c) => c.employeeId === employeeId);
  const wantSet = new Set(
    interests.flatMap((i) => i.skillsWantToLearn).map((s) => s.toLowerCase()),
  );

  return NEXORA_EMPLOYEE_SKILLS.filter((s) => s.employeeId === employeeId).map((rec) => {
    const def = SKILL_DEF_BY_ID.get(rec.skillId);
    const matchingProj = contribs.find((c) => c.skillsAppliedIds.includes(rec.skillId));
    const validation = mapValidationStatus(rec);
    return {
      id: rec.empSkillId,
      skillId: rec.skillId,
      name: rec.skillName,
      category: mapSkillCategory(def),
      level: rec.effectiveLevel,
      selfReportedLevel: rec.selfReportedLevel,
      managerAssessedLevel: rec.managerAssessedLevel,
      validatedLevel: rec.validatedLevel,
      validation,
      validationMethod: rec.validationMethod,
      confidence: rec.confidence,
      months: Math.max(3, Math.round(rec.yearsExperience * 12)),
      acquired: mapAcquiredSource(rec),
      applied: matchingProj
        ? `${matchingProj.projectRole} · ${matchingProj.projectName}`
        : `${def?.subCategory ?? "Core"} practice (${rec.lastUsedYear})`,
      project: matchingProj?.projectName ?? "",
      evidence:
        rec.validationMethod === "Not yet validated"
          ? `Self-reported L${rec.selfReportedLevel}${rec.managerAssessedLevel ? ` · Manager assessed L${rec.managerAssessedLevel}` : ""} (awaiting validation)`
          : `${rec.validationMethod} (${rec.validationDate || rec.lastUpdated})`,
      interest:
        wantSet.has(rec.skillName.toLowerCase()) ||
        def?.lifecycleStage === "Emerging" ||
        def?.lifecycleStage === "Growing",
      updated: rec.lastUpdated,
    };
  });
}

export function buildSkillsByEmployeeMap(): Record<string, Skill[]> {
  const out: Record<string, Skill[]> = {};
  NEXORA_EMPLOYEES.forEach((e) => {
    out[e.employeeId] = buildSkillsForEmployee(e.employeeId);
  });
  return out;
}

export function getEmployeeProjects(employeeId: string) {
  return NEXORA_PROJECT_CONTRIBUTIONS.filter((c) => c.employeeId === employeeId).map((c) => {
    const proj = NEXORA_PROJECTS.find((p) => p.projectId === c.projectId);
    return {
      id: c.contributionId,
      projectId: c.projectId,
      name: c.projectName,
      client: proj?.client ?? "Nexora Internal",
      industry: proj?.industry ?? "Technology",
      period: `${c.startDate} – ${c.endDate}`,
      role: c.projectRole,
      allocationPct: c.allocationPct,
      status: c.assignmentStatus,
      rating: c.contributionRating,
      hoursLogged: c.hoursLogged,
      skills: c.skillsApplied,
      outcome: c.keyContribution,
    };
  });
}

export function getEmployeeCertifications(employeeId: string) {
  return NEXORA_LEARNING_HISTORY.filter(
    (h) => h.employeeId === employeeId && (h.status === "Completed" || h.credentialId),
  ).map((h) => {
    const course = NEXORA_LEARNING_CATALOG.find((c) => c.courseId === h.courseId);
    return {
      id: h.learningRecordId,
      name: h.courseTitle,
      issuer: course?.provider ?? "Nexora Academy",
      date: h.completionDate && h.completionDate !== "—" ? h.completionDate : h.startDate,
      verified: Boolean(h.credentialId) || (h.assessmentScore ?? 0) >= 80,
      score: h.assessmentScore,
      credentialId: h.credentialId,
    };
  });
}

export function getEmployeeHistory(employeeId: string) {
  const updates = NEXORA_PROFILE_UPDATES.filter((u) => u.employeeId === employeeId)
    .slice(0, 12)
    .map((u) => ({
      date: u.updateDate,
      title: `${u.profileSection}: ${u.fieldChanged} → ${u.newValue}`,
      detail: `Updated by ${u.updatedBy} via ${u.sourceSystem} · ${u.approvalStatus}`,
    }));
  if (updates.length > 0) return updates;
  return [
    {
      date: "01 Dec 2026",
      title: "Skills Passport synced with Nexora HRIS",
      detail: "Profile active and verified",
    },
  ];
}

export function getEmployeeEndorsements(employeeId: string) {
  const emp = getEmployeeDetail(employeeId);
  const contribs = NEXORA_PROJECT_CONTRIBUTIONS.filter(
    (c) => c.employeeId === employeeId && c.contributionRating >= 4,
  );
  const items = contribs.slice(0, 3).map((c) => ({
    by: c.ratedBy === "Project Manager" ? emp.manager : c.ratedBy,
    role: `${c.ratedBy} · ${c.projectName}`,
    skill: c.skillsApplied[0] ?? "Delivery Excellence",
    note: `${c.keyContribution} (Rated ${c.contributionRating}/5 across ${c.hoursLogged} hrs).`,
    date: c.endDate,
  }));
  if (items.length > 0) return items;
  return [
    {
      by: emp.manager,
      role: `Manager · ${emp.department}`,
      skill: "Core Role Delivery",
      note: `Consistent FY26 performance rating (${emp.perfRating}/5) with ${emp.potentialRating.toLowerCase()} growth potential.`,
      date: emp.lastProfileUpdate,
    },
  ];
}

export function getEmployeeWorkExperience(employeeId: string) {
  return NEXORA_WORK_EXPERIENCE.filter((w) => w.employeeId === employeeId);
}

export function getEmployeeCompetencies(skills: Skill[]) {
  const avg = (pred: (s: Skill) => boolean, fallback = 2.5) => {
    const list = skills.filter(pred);
    if (list.length === 0) return fallback;
    return Number((list.reduce((a, b) => a + b.level, 0) / list.length).toFixed(1));
  };
  return [
    { name: "Core Engineering", current: avg((s) => s.category === "Technical", 3), target: 4 },
    { name: "Cloud & Data", current: avg((s) => s.category === "Digital", 2.5), target: 4 },
    { name: "AI & Emerging", current: avg((s) => s.category === "Emerging", 1.5), target: 3.5 },
    { name: "Delivery & Domain", current: avg((s) => s.category === "Functional", 3), target: 4 },
    { name: "Collaboration", current: avg((s) => s.category === "Behavioural", 3), target: 4 },
    {
      name: "Leadership",
      current: avg((s) => s.category === "Leadership" || s.name === "Stakeholder Management", 2),
      target: 3.5,
    },
  ];
}

/* ---------------- Default Active Personas ---------------- */

export const DEFAULT_EMPLOYEE_ID = "NX10001";
export const EMPLOYEE = getEmployeeDetail(DEFAULT_EMPLOYEE_ID);

export const HR_ADMIN = {
  name: "Meenakshi Rao",
  initials: "MR",
  role: "Head of Workforce Planning & Skills CoE",
  department: "People & Strategy · Nexora",
};

export const LD_ADMIN = {
  name: "Kavita Sharma",
  initials: "KS",
  role: "Head of L&D · Nexora Academy",
  department: "Capability & Learning",
};

export const NEXORA_MANAGERS = [
  "NX10004", // Vikram Singh (Digital Engineering — 5 reports)
  "NX10010", // Karan Malhotra (Data & AI / Automation — 5 reports)
  "NX10016", // Joseph Fernandes (Cloud & Security — 3 reports)
  "NX10018", // Amit Verma (Delivery Manager — 3 reports)
  "NX10013", // Lakshmi Pillai (BPM / ITeS — 2 reports)
].map((id) => {
  const e = EMP_BY_ID.get(id)!;
  const reports = NEXORA_EMPLOYEES.filter((x) => x.managerId === id);
  return {
    id: e.employeeId,
    name: e.fullName,
    initials: initialsFor(e.fullName),
    role: `${e.jobTitle}, ${e.businessUnit}`,
    department: e.businessUnit,
    location: e.location,
    reportIds: reports.map((r) => r.employeeId),
  };
});

export const MANAGER_USER = NEXORA_MANAGERS[0]!;

export const RECRUITER_USER = {
  name: "Vikram Menon",
  initials: "VM",
  role: "Internal Mobility & Talent Acquisition Lead",
  department: "Talent Acquisition · Nexora",
};

export const INITIAL_SKILLS: Skill[] = buildSkillsForEmployee(DEFAULT_EMPLOYEE_ID);

export const TAXONOMY: {
  id: string;
  name: string;
  category: Category;
  subCategory: string;
  lifecycleStage: string;
  type: "Technical" | "Behavioural";
  demand: "Critical" | "Rising" | "Stable";
}[] = NEXORA_SKILL_TAXONOMY.map((s) => {
  const gap = SKILL_GAP_BY_ID.get(s.skillId);
  const demand: "Critical" | "Rising" | "Stable" =
    gap?.priority === "Critical"
      ? "Critical"
      : s.lifecycleStage === "Emerging" ||
          s.lifecycleStage === "Growing" ||
          gap?.priority === "High"
        ? "Rising"
        : "Stable";
  return {
    id: s.skillId,
    name: s.skillName,
    category: mapSkillCategory(s),
    subCategory: s.subCategory,
    lifecycleStage: s.lifecycleStage,
    type: s.skillType === "Soft" ? "Behavioural" : "Technical",
    demand,
  };
});

export const COMPETENCIES = getEmployeeCompetencies(INITIAL_SKILLS);

export const SKILL_GROWTH = [
  { period: "2022", skills: 5 },
  { period: "2023", skills: 7 },
  { period: "2024", skills: 9 },
  { period: "H1 2025", skills: 10 },
  { period: "H2 2025", skills: 11 },
  { period: "H1 2026", skills: 12 },
  { period: "Dec 2026", skills: INITIAL_SKILLS.length },
];

export const CERTIFICATIONS = getEmployeeCertifications(DEFAULT_EMPLOYEE_ID);
export const PROJECTS = getEmployeeProjects(DEFAULT_EMPLOYEE_ID);
export const HISTORY = getEmployeeHistory(DEFAULT_EMPLOYEE_ID);
export const ENDORSEMENTS = getEmployeeEndorsements(DEFAULT_EMPLOYEE_ID);

export const TARGET_ROLE_SKILLS = NEXORA_ROLE_SKILL_REQS.filter(
  (r) => r.roleId === EMPLOYEE.targetRoleId,
).map((r) => {
  const held = INITIAL_SKILLS.find((s) => s.name.toLowerCase() === r.skillName.toLowerCase());
  return {
    name: r.skillName,
    current: held?.level ?? 0,
    target: r.requiredLevel,
    importance: r.importance,
  };
});

export const LEARNING = NEXORA_LEARNING_RECS.filter((r) => r.employeeId === DEFAULT_EMPLOYEE_ID)
  .slice(0, 6)
  .map((r) => ({
    id: r.recId,
    courseId: r.courseId,
    title: r.recommendedCourse,
    type: r.priority === "P1" ? "Priority Course" : "Course",
    skill: r.skillName,
    duration: `${r.courseHours} h (~${r.estWeeksToClose} wks)`,
    xp: Math.min(240, Math.max(80, r.courseHours * 4)),
    tokens: Math.min(140, Math.max(50, r.courseHours * 2)),
    status: r.status,
  }));

export const BADGES = [
  {
    name: "GenAI Pioneer",
    detail: "Certified in Generative AI & LLMs (Level 2)",
    date: "15 Oct 2026",
    icon: "flame",
  },
  {
    name: "Core Banking Builder",
    detail: "4.0/5 contribution on Helios Bank API Modernisation",
    date: "01 Nov 2026",
    icon: "shield",
  },
  {
    name: "Verified Twelve",
    detail: "12 of 13 passport skills independently or manager verified",
    date: "04 Nov 2026",
    icon: "file",
  },
  {
    name: "AI Route Explorer",
    detail: "Active career transition into ML / GenAI Engineer",
    date: "01 Dec 2026",
    icon: "chart",
  },
] as const;

export const LEVEL_TITLES = [
  "Explorer",
  "Learner",
  "Practitioner",
  "Specialist",
  "Navigator",
  "Strategist",
  "Luminary",
];
const THRESHOLDS = [0, 400, 900, 1500, 2200, 3000, 4000];

export function levelFor(xp: number) {
  let idx = 0;
  THRESHOLDS.forEach((t, i) => {
    if (xp >= t) idx = i;
  });
  const floor = THRESHOLDS[idx] ?? 0;
  const next = THRESHOLDS[idx + 1] ?? floor + 1500;
  return {
    level: idx + 1,
    title: LEVEL_TITLES[idx] ?? "Luminary",
    floor,
    next,
    pct: Math.min(100, Math.round(((xp - floor) / (next - floor)) * 100)),
  };
}

/* ---------------- Career Skill Tree (Nexora Technologies Pathways) ---------------- */

export type NodeState = "acquired" | "developing" | "gap" | "locked";

export interface TreeNode {
  id: string;
  skillId: string;
  name: string;
  x: number;
  y: number;
  state: NodeState;
  current: number;
  target: number;
  description: string;
  why: string;
  courses: string[];
  hours: number;
  challenge: string;
  prereqs: string[];
}

export const TREE_W = 1140;
export const TREE_H = 680;
export const NODE_W = 192;
export const NODE_H = 56;

function coursesForSkill(skillId: string): { titles: string[]; hours: number } {
  const list = NEXORA_LEARNING_CATALOG.filter((c) => c.skillId === skillId);
  if (list.length === 0) return { titles: ["Nexora Academy Applied Lab"], hours: 20 };
  return {
    titles: list.map((c) => `${c.courseTitle} (${c.provider}, ${c.durationHours}h)`),
    hours: list[0]?.durationHours ?? 24,
  };
}

function makeNode(
  id: string,
  skillId: string,
  x: number,
  y: number,
  target: number,
  prereqs: string[],
  description: string,
  why: string,
  challenge: string,
): TreeNode {
  const def = SKILL_DEF_BY_ID.get(skillId);
  const name = def?.skillName ?? id;
  const { titles, hours } = coursesForSkill(skillId);
  return {
    id,
    skillId,
    name,
    x,
    y,
    state: "gap",
    current: 0,
    target,
    prereqs,
    description,
    why,
    courses: titles,
    hours,
    challenge,
  };
}

export const TREE_NODES: TreeNode[] = [
  // Column 1: Core Foundations (x = 16)
  makeNode(
    "java",
    "SK001",
    16,
    90,
    3,
    [],
    "Enterprise Java application development and object-oriented architecture.",
    "Foundation for Digital Engineering and transfers strongly into Python (0.70 similarity).",
    "Refactor a legacy service module with clean domain boundaries.",
  ),
  makeNode(
    "python",
    "SK002",
    16,
    210,
    4,
    [],
    "Python scripting, data pipelines, and ML/AI engineering workloads.",
    "Core gateway skill for Data Engineering, Machine Learning, and GenAI roles.",
    "Ship a modular Python evaluation pipeline with unit tests.",
  ),
  makeNode(
    "sql",
    "SK004",
    16,
    330,
    3,
    [],
    "Relational querying, analytical window functions, and warehouse tuning.",
    "Required across 9 Nexora roles from Software Engineering to Data & AI.",
    "Optimise a multi-join analytics query to run under 500ms.",
  ),
  makeNode(
    "agile",
    "SK036",
    16,
    450,
    3,
    [],
    "Iterative sprint delivery, backlog slicing, and cross-functional ceremonies.",
    "Core delivery operating rhythm across Nexora client squads.",
    "Facilitate sprint planning and retrospective for one release.",
  ),
  makeNode(
    "communication",
    "SK042",
    16,
    570,
    3,
    [],
    "Structured client, executive, and engineering communication.",
    "Critical across all 20 Nexora roles and leadership tracks.",
    "Present an architecture trade-off memo to client stakeholders.",
  ),

  // Column 2: Engineering, Cloud & Data Core (x = 300)
  makeNode(
    "spring-boot",
    "SK006",
    300,
    50,
    4,
    ["java"],
    "Production REST microservices and cloud-ready Spring Boot applications.",
    "Powers Helios Bank Core Banking API Modernisation and key client platforms.",
    "Implement resilient circuit-breaking and health telemetry in a Spring service.",
  ),
  makeNode(
    "aws",
    "SK009",
    300,
    170,
    3,
    ["java", "python"],
    "Cloud compute, networking, IAM, and managed services on AWS.",
    "Core requirement for Cloud Engineers, SREs, and AI Solutions Architects.",
    "Deploy an auto-scaling container workload with least-privilege IAM.",
  ),
  makeNode(
    "ml",
    "SK023",
    300,
    290,
    3,
    ["python", "sql"],
    "Supervised/unsupervised modelling, feature engineering, and model evaluation.",
    "Primary feeder skill for Generative AI & LLMs (0.65 similarity, 10 wks).",
    "Train and cross-validate a churn or risk prediction baseline.",
  ),
  makeNode(
    "etl",
    "SK017",
    300,
    410,
    3,
    ["python", "sql"],
    "Scalable batch and streaming data pipelines, medallion architecture, and governance.",
    "Links SQL & Python practitioners into Spark, Databricks, and AI platforms.",
    "Build an idempotent ingestion pipeline with automated quality checks.",
  ),
  makeNode(
    "stakeholder",
    "SK040",
    300,
    530,
    4,
    ["agile", "communication"],
    "Managing client expectations, alignment, and executive trade-offs.",
    "Essential for Technical Leads, Architects, and Project/Delivery Managers.",
    "Lead a quarterly steering review with client product sponsors.",
  ),

  // Column 3: High-Growth Specialisations (x = 590)
  makeNode(
    "kubernetes",
    "SK012",
    590,
    60,
    3,
    ["aws", "spring-boot"],
    "Container orchestration, Helm charts, scaling, and production cluster ops.",
    "High-growth cloud infrastructure capability (+22% YoY market demand).",
    "Deploy a zero-downtime canary rollout on EKS/AKS.",
  ),
  makeNode(
    "cloud-sec",
    "SK030",
    590,
    175,
    3,
    ["aws"],
    "Cloud posture management, IAM hardening, and container security controls.",
    "Supports SG05 Zero Major Breaches; 70% H3 shortage across Nexora.",
    "Audit a cloud landing zone and remediate top 5 IAM/network risks.",
  ),
  makeNode(
    "genai",
    "SK024",
    590,
    290,
    4,
    ["ml", "python"],
    "Foundation models, LLM integration, evaluation harnesses, and fine-tuning.",
    "Drives SG01 (18% AI revenue share); +62% YoY market demand growth.",
    "Ship an evaluated LLM workflow with latency, cost, and hallucination guardrails.",
  ),
  makeNode(
    "databricks",
    "SK019",
    590,
    410,
    3,
    ["etl"],
    "Lakehouse architecture, Delta Lake, and distributed Spark analytics.",
    "Core platform for Meridian Retail Real-Time Lakehouse and AI data pipelines.",
    "Build a Delta Live Tables pipeline with Unity Catalog lineage.",
  ),
  makeNode(
    "pm",
    "SK037",
    590,
    530,
    3,
    ["stakeholder", "agile"],
    "Delivery governance, risk mitigation, commercial tracking, and RAID management.",
    "Bridge from IC / Lead roles into Project & Delivery Management.",
    "Run a milestone risk burn-down across two agile pods.",
  ),

  // Column 4: Strategic Frontier & Pinnacle Skills (x = 900)
  makeNode(
    "mlops",
    "SK028",
    900,
    70,
    3,
    ["kubernetes", "genai"],
    "CI/CD for ML & LLMs, model registry, drift monitoring, and prompt telemetry.",
    "Critical bottleneck for productionising GenAI systems (+55% YoY growth).",
    "Automate model evaluation, deployment, and drift alerting in CI/CD.",
  ),
  makeNode(
    "rag",
    "SK026",
    900,
    185,
    4,
    ["genai", "databricks"],
    "Vector retrieval, hybrid search, chunking strategies, and grounded citations.",
    "Core requirement for ML / GenAI Engineer (R10) & AI Solutions Architect (R18).",
    "Deliver a production RAG assistant with >90% groundedness score.",
  ),
  makeNode(
    "agentic",
    "SK027",
    900,
    300,
    3,
    ["rag", "genai"],
    "Multi-step autonomous tool-using agents, orchestration graphs, and guardrails.",
    "Fastest-growing emerging skill (+140% YoY) for SG01 & SG03 BPM automation.",
    "Build a supervised tool-calling agent with human-in-the-loop approvals.",
  ),
  makeNode(
    "responsible-ai",
    "SK045",
    900,
    415,
    3,
    ["genai", "cloud-sec"],
    "AI risk governance, bias testing, privacy compliance, and EU/enterprise controls.",
    "Required for AI Solutions Architects (R18) and regulated BFSI/Healthcare engagements.",
    "Complete an AI governance & red-teaming review for a client GenAI app.",
  ),
  makeNode(
    "leadership",
    "SK041",
    900,
    530,
    3,
    ["pm", "stakeholder"],
    "Coaching engineers, building high-trust pods, and developing career pipelines.",
    "Defines Technical Lead (R04), Project Manager (R14), and Delivery Manager (R19).",
    "Mentor two mid-level engineers through a validated skill upgrade.",
  ),
];

/* ---------------- Target Role Profiles (All 20 Nexora Roles R01–R20) ---------------- */

export interface RoleProfile {
  roleId: string;
  role: string;
  department: string;
  jobFamily: string;
  grade: string;
  scenarioGroup: string;
  criticalRole: boolean;
  emergingRole: boolean;
  nextCareerMoves: string[];
  summary: string;
  requiredSkills: {
    skillId: string;
    name: string;
    target: number;
    weight: number;
    importance: "Core" | "Preferred";
  }[];
  requiredCompetencies: string[];
  estimatedWeeks: number;
}

function competenciesForRole(jobFamily: string, bu: string): string[] {
  if (bu === "Data & AI" || jobFamily.includes("AI") || jobFamily.includes("Data")) {
    return ["Core Engineering", "Cloud & Data", "AI & Emerging"];
  }
  if (bu === "Cloud & Infrastructure" || bu === "Cybersecurity") {
    return ["Core Engineering", "Cloud & Data", "Delivery & Domain"];
  }
  if (bu === "Delivery & Consulting" || jobFamily.includes("Management")) {
    return ["Delivery & Domain", "Collaboration", "Leadership"];
  }
  return ["Core Engineering", "Delivery & Domain", "Collaboration"];
}

export const ROLE_PROFILES: RoleProfile[] = NEXORA_ROLES.map((r) => {
  const reqs = NEXORA_ROLE_SKILL_REQS.filter((rq) => rq.roleId === r.roleId);
  const jd = JD_BY_ROLE_ID.get(r.roleId);
  return {
    roleId: r.roleId,
    role: r.jobTitle,
    department: r.businessUnit,
    jobFamily: r.jobFamily,
    grade: r.grade,
    scenarioGroup: r.scenarioGroup,
    criticalRole: r.criticalRole,
    emergingRole: r.emergingRole,
    nextCareerMoves: r.nextCareerMoveIds
      .map((id) => ROLE_BY_ID.get(id)?.jobTitle)
      .filter((x): x is string => Boolean(x)),
    summary: jd?.roleSummary ?? `${r.jobTitle} in ${r.businessUnit} (${r.grade}).`,
    requiredSkills: reqs.map((rq) => ({
      skillId: rq.skillId,
      name: rq.skillName,
      target: rq.requiredLevel,
      weight: rq.weight,
      importance: rq.importance === "Core" ? "Core" : "Preferred",
    })),
    requiredCompetencies: competenciesForRole(r.jobFamily, r.businessUnit),
    estimatedWeeks: r.emergingRole ? 16 : r.criticalRole ? 12 : 8,
  };
});

/* ---------------- Internal Talent Marketplace Vacancies (17 Open Roles · 335 Requisitions) ---------------- */

export interface VacancySkillReq {
  skillId?: string;
  name: string;
  target: number;
  required: boolean;
  weight?: number;
}

export interface InternalVacancy {
  id: string;
  roleId?: string;
  title: string;
  department: string;
  grade?: string;
  location: string;
  manager: string;
  employmentType: "Full-time" | "Internal Secondment" | "Project Rotation";
  openings: number;
  deadline: string;
  postedDate: string;
  status: "Open" | "Closing Soon" | "Filled";
  experienceReq: string;
  description: string;
  responsibilities?: string[];
  requiredCompetencies: string[];
  skills: VacancySkillReq[];
  buildVsBuySignal?: string;
  scarcityIndex?: number;
  avgTimeToHireDays?: number;
  criticalRole?: boolean;
  emergingRole?: boolean;
}

function hiringManagerForBu(bu: string): string {
  if (bu === "Digital Engineering") return "Vikram Singh";
  if (bu === "Data & AI" || bu === "Intelligent Automation") return "Karan Malhotra";
  if (bu === "Cloud & Infrastructure" || bu === "Cybersecurity") return "Joseph Fernandes";
  if (bu === "Delivery & Consulting") return "Amit Verma";
  return "Lakshmi Pillai";
}

function locationForRole(roleId: string, bu: string): string {
  if (bu === "Data & AI") return "Bengaluru / Hyderabad · Hybrid";
  if (bu === "Cloud & Infrastructure") return "Bengaluru / Hyderabad · Hybrid";
  if (bu === "Cybersecurity") return "Chennai / Bengaluru · Hybrid";
  if (bu === "Intelligent Automation") return "Noida / Pune · Hybrid";
  if (roleId === "R01" || roleId === "R02") return "Bengaluru / Pune / Hyderabad · Hybrid";
  return "Bengaluru · Hybrid";
}

export const INITIAL_VACANCIES: InternalVacancy[] = NEXORA_JOB_DESCRIPTIONS.filter(
  (jd) => jd.openRequisitions > 0,
)
  .sort((a, b) => {
    const rA = ROLE_BY_ID.get(a.roleId);
    const rB = ROLE_BY_ID.get(b.roleId);
    const scoreA = (rA?.emergingRole ? 2 : 0) + (rA?.criticalRole ? 1 : 0);
    const scoreB = (rB?.emergingRole ? 2 : 0) + (rB?.criticalRole ? 1 : 0);
    return scoreB - scoreA || b.openRequisitions - a.openRequisitions;
  })
  .map((jd) => {
    const role = ROLE_BY_ID.get(jd.roleId)!;
    const reqs = NEXORA_ROLE_SKILL_REQS.filter((rq) => rq.roleId === jd.roleId);
    const market = MARKET_ROLE_BY_ID.get(jd.roleId);
    return {
      id: `vac-${jd.roleId.toLowerCase()}`,
      roleId: jd.roleId,
      title: jd.jobTitle,
      department: role.businessUnit,
      grade: role.grade,
      location: locationForRole(jd.roleId, role.businessUnit),
      manager: hiringManagerForBu(role.businessUnit),
      employmentType: role.emergingRole ? "Full-time" : "Full-time",
      openings: jd.openRequisitions,
      deadline: role.criticalRole ? "31 Jan 2027" : "28 Feb 2027",
      postedDate: jd.lastReviewed,
      status: jd.openRequisitions <= 7 ? "Closing Soon" : "Open",
      experienceReq: `${jd.minExperienceYrs} years · ${jd.education}`,
      description: `${jd.roleSummary} ${jd.keyResponsibilities.join(". ")}.`,
      responsibilities: jd.keyResponsibilities,
      requiredCompetencies: competenciesForRole(role.jobFamily, role.businessUnit),
      skills: reqs.map((rq) => ({
        skillId: rq.skillId,
        name: rq.skillName,
        target: rq.requiredLevel,
        required: rq.importance === "Core",
        weight: rq.weight,
      })),
      buildVsBuySignal: market?.buildVsBuySignal ?? "Build + Buy",
      scarcityIndex: market?.talentScarcityIndex ?? 6,
      avgTimeToHireDays: market?.avgTimeToHireDays ?? 45,
      criticalRole: role.criticalRole,
      emergingRole: role.emergingRole,
    };
  });

/* ---------------- Career Quests & L&D Catalogue (All 48 Courses C001–C048) ---------------- */

export type QuestStatus =
  "recommended" | "pending_approval" | "active" | "awaiting_assessment" | "completed";

export interface QuestMilestone {
  id: string;
  step: number;
  title: string;
  type: "Course" | "Lab" | "Project" | "Mentorship" | "Assessment" | "Evidence";
  skill: string;
  courseId?: string;
  duration: string;
  xp: number;
  tokens: number;
  completed: boolean;
  evidenceSubmitted?: string;
}

export interface CareerQuest {
  id: string;
  title: string;
  targetRole: string;
  targetRoleId?: string;
  employeeId?: string;
  employeeName: string;
  vacancyId?: string;
  status: QuestStatus;
  mentor: string;
  estimatedDuration: string;
  xpReward: number;
  tokenReward: number;
  badgeReward: string;
  skillGaps: { skill: string; current: number; target: number }[];
  learningObjectives: string[];
  milestones: QuestMilestone[];
  ldApproved: boolean;
  assessmentScore?: number;
}

function buildSeedQuests(): CareerQuest[] {
  const ananyaRecsR10 = NEXORA_LEARNING_RECS.filter(
    (r) => r.employeeId === "NX10001" && r.targetRoleId === "R10",
  );
  const ananyaRecsR18 = NEXORA_LEARNING_RECS.filter(
    (r) => r.employeeId === "NX10001" && r.targetRoleId === "R18",
  );
  const priyaRecs = NEXORA_LEARNING_RECS.filter(
    (r) => r.employeeId === "NX10003" && r.targetRoleId === "R10",
  );

  const r10Milestones: QuestMilestone[] = ananyaRecsR10.slice(0, 4).map((rec, idx) => ({
    id: `m-r10-${idx + 1}`,
    step: idx + 1,
    title: `${rec.recommendedCourse} (${rec.courseId})`,
    type: idx === 0 ? "Course" : idx === 1 ? "Course" : "Lab",
    skill: rec.skillName,
    courseId: rec.courseId,
    duration: `${rec.courseHours} h (~${rec.estWeeksToClose} wks)`,
    xp: 120,
    tokens: 80,
    completed: rec.status === "Already in progress" && idx === 0,
  }));
  r10Milestones.push({
    id: "m-r10-assess",
    step: r10Milestones.length + 1,
    title: "Production RAG Capstone & L&D Practical Assessment",
    type: "Assessment",
    skill: "Retrieval-Augmented Generation (RAG)",
    duration: "2 h",
    xp: 220,
    tokens: 150,
    completed: false,
  });

  const r18Milestones: QuestMilestone[] = ananyaRecsR18.slice(0, 4).map((rec, idx) => ({
    id: `m-r18-${idx + 1}`,
    step: idx + 1,
    title: `${rec.recommendedCourse} (${rec.courseId})`,
    type: "Course",
    skill: rec.skillName,
    courseId: rec.courseId,
    duration: `${rec.courseHours} h (~${rec.estWeeksToClose} wks)`,
    xp: 130,
    tokens: 85,
    completed: false,
  }));
  r18Milestones.push({
    id: "m-r18-assess",
    step: r18Milestones.length + 1,
    title: "AI Architecture Blueprint & Governance Panel",
    type: "Assessment",
    skill: "Responsible AI & AI Governance",
    duration: "2 h",
    xp: 240,
    tokens: 160,
    completed: false,
  });

  const priyaMilestones: QuestMilestone[] = priyaRecs.slice(0, 3).map((rec, idx) => ({
    id: `m-priya-${idx + 1}`,
    step: idx + 1,
    title: `${rec.recommendedCourse} (${rec.courseId})`,
    type: "Course",
    skill: rec.skillName,
    courseId: rec.courseId,
    duration: `${rec.courseHours} h`,
    xp: 120,
    tokens: 75,
    completed: idx < 2,
  }));
  priyaMilestones.push({
    id: "m-priya-assess",
    step: priyaMilestones.length + 1,
    title: "GenAI Pipeline Practical Assessment",
    type: "Assessment",
    skill: "Generative AI & LLMs",
    duration: "90 min",
    xp: 200,
    tokens: 140,
    completed: false,
  });

  return [
    {
      id: "quest-nx10001-r10",
      title: "ML / GenAI Engineer Readiness Quest",
      targetRole: "ML / GenAI Engineer",
      targetRoleId: "R10",
      employeeId: "NX10001",
      employeeName: "Ananya Iyer",
      vacancyId: "vac-r10",
      status: "active",
      mentor: "Riya Chatterjee (ML / GenAI Engineer)",
      estimatedDuration: "14 weeks",
      xpReward: 550,
      tokenReward: 380,
      badgeReward: "GenAI Builder",
      skillGaps: ananyaRecsR10.slice(0, 5).map((r) => ({
        skill: r.skillName,
        current: r.currentLevel,
        target: r.requiredLevel,
      })),
      learningObjectives: [
        "Bridge Python (L3→L4) and Machine Learning foundations from Java engineering background",
        "Build and evaluate production Retrieval-Augmented Generation (RAG) & LLM systems",
        "Validate MLOps / LLMOps readiness for Helios Bank GenAI Advisory Copilot",
      ],
      ldApproved: true,
      milestones: r10Milestones,
    },
    {
      id: "quest-nx10001-r18",
      title: "AI Solutions Architect Quest",
      targetRole: "AI Solutions Architect",
      targetRoleId: "R18",
      employeeId: "NX10001",
      employeeName: "Ananya Iyer",
      vacancyId: "vac-r18",
      status: "recommended",
      mentor: "Joseph Fernandes (Cloud Architect)",
      estimatedDuration: "20 weeks",
      xpReward: 680,
      tokenReward: 450,
      badgeReward: "AI Architect Pathfinder",
      skillGaps: ananyaRecsR18.slice(0, 5).map((r) => ({
        skill: r.skillName,
        current: r.currentLevel,
        target: r.requiredLevel,
      })),
      learningObjectives: [
        "Design end-to-end cloud-native AI architectures on AWS with Responsible AI controls",
        "Master RAG, Agentic AI Frameworks, and executive stakeholder advisory",
      ],
      ldApproved: false,
      milestones: r18Milestones,
    },
    {
      id: "quest-nx10003-r10",
      title: "Data Engineer → ML / GenAI Engineer Quest",
      targetRole: "ML / GenAI Engineer",
      targetRoleId: "R10",
      employeeId: "NX10003",
      employeeName: "Priya Nair",
      vacancyId: "vac-r10",
      status: "pending_approval",
      mentor: "Karan Malhotra",
      estimatedDuration: "12 weeks",
      xpReward: 520,
      tokenReward: 340,
      badgeReward: "AI Data Pathfinder",
      skillGaps: priyaRecs.slice(0, 4).map((r) => ({
        skill: r.skillName,
        current: r.currentLevel,
        target: r.requiredLevel,
      })),
      learningObjectives: [
        "Leverage strong Python, SQL, and Spark foundations to master LLMs & RAG",
        "Deliver production GenAI data ingestion pipeline with evaluation metrics",
      ],
      ldApproved: false,
      milestones: priyaMilestones,
    },
  ];
}

export const INITIAL_QUESTS: CareerQuest[] = buildSeedQuests();

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  format: "Course" | "Practice lab" | "Workshop" | "Certification Prep";
  skills: string[];
  skillId?: string;
  levelFrom?: number;
  levelTo?: number;
  competency: string;
  hours: number;
  costInr?: number;
  leadsToCredential?: boolean;
  enrolments: number;
  completionRate: number;
  effectiveness: number;
}

function mapModalityToFormat(modality: string, cred: boolean): CourseItem["format"] {
  if (cred) return "Certification Prep";
  const m = modality.toLowerCase();
  if (m.includes("lab") || m.includes("bootcamp") || m.includes("hands-on")) return "Practice lab";
  if (m.includes("workshop") || m.includes("classroom")) return "Workshop";
  return "Course";
}

export const INITIAL_COURSES: CourseItem[] = NEXORA_LEARNING_CATALOG.map((c) => {
  const hist = NEXORA_LEARNING_HISTORY.filter((h) => h.courseId === c.courseId);
  const completedCount = hist.filter((h) => h.status === "Completed").length;
  const recsCount = NEXORA_LEARNING_RECS.filter((r) => r.courseId === c.courseId).length;
  const enrolments = Math.max(hist.length * 14 + recsCount * 3, 12);
  const completionRate = hist.length > 0 ? Math.round((completedCount / hist.length) * 100) : 76;
  const rated = hist.filter((h) => h.learnerRating !== null);
  const avgRating =
    rated.length > 0 ? rated.reduce((s, h) => s + (h.learnerRating ?? 4), 0) / rated.length : 4.3;
  const def = SKILL_DEF_BY_ID.get(c.skillId);

  return {
    id: c.courseId,
    title: c.courseTitle,
    provider: c.provider,
    format: mapModalityToFormat(c.modality, c.leadsToCredential),
    skills: [c.skillName],
    skillId: c.skillId,
    levelFrom: c.levelFrom,
    levelTo: c.levelTo,
    competency: def?.subCategory ?? "Core Engineering",
    hours: c.durationHours,
    costInr: c.costInr,
    leadsToCredential: c.leadsToCredential,
    enrolments,
    completionRate: Math.max(58, Math.min(96, completionRate)),
    effectiveness: Math.round((avgRating / 5) * 100),
  };
});

/* ---------------- SkillVerse Token Economy (Digital Currency) ---------------- */

export interface TokenReward {
  id: string;
  title: string;
  category: "Time Off & Leave" | "Learning & Growth" | "Wellness & Perks" | "Impact";
  cost: number;
  description: string;
  policyNote: string;
  requiresDate?: boolean;
  popular?: boolean;
}

export const TOKEN_REWARDS: TokenReward[] = [
  {
    id: "rew-leave-1d",
    title: "1 Paid Recharge Leave Day",
    category: "Time Off & Leave",
    cost: 450,
    description:
      "Redeem one extra paid day off above your standard Nexora annual leave balance. Syncs directly with manager approval.",
    policyNote: "Eligible up to 4 days per calendar year",
    requiresDate: true,
    popular: true,
  },
  {
    id: "rew-leave-half",
    title: "Half-Day Friday Off",
    category: "Time Off & Leave",
    cost: 250,
    description: "Wrap up work at 1:00 PM on any Friday of your choice with full pay.",
    policyNote: "Instant calendar block · Manager notified",
    requiresDate: true,
    popular: true,
  },
  {
    id: "rew-leave-2d",
    title: "2-Day Extended Wellness Leave",
    category: "Time Off & Leave",
    cost: 850,
    description:
      "Combine two consecutive paid recharge days for a long weekend getaway or deep rest.",
    policyNote: "Requires 7 days advance notice",
    requiresDate: true,
  },
  {
    id: "rew-cert",
    title: "External Certification Exam Voucher",
    category: "Learning & Growth",
    cost: 550,
    description:
      "100% exam fee coverage for AWS Solutions Architect, CKA, Databricks, Azure AI, or CISSP credentials.",
    policyNote: "Valid for 12 months from redemption",
  },
  {
    id: "rew-coaching",
    title: "1-on-1 Principal Architect Mentoring",
    category: "Learning & Growth",
    cost: 350,
    description:
      "Two 45-minute career and system-design sessions with a Nexora AI or Cloud Architect.",
    policyNote: "Matched within 5 working days",
  },
  {
    id: "rew-gear",
    title: "Workspace & Learning Gear Credit (₹5,000)",
    category: "Wellness & Perks",
    cost: 400,
    description: "Spend on ergonomic accessories, technical books, or cloud sandbox credits.",
    policyNote: "Reimbursed on next payroll cycle",
  },
  {
    id: "rew-summit",
    title: "AI & Cloud Summit Pass Stipend",
    category: "Learning & Growth",
    cost: 900,
    description: "Sponsored pass to a regional GenAI, Kubernetes, or Data Engineering conference.",
    policyNote: "Includes 1 paid conference attendance day",
  },
  {
    id: "rew-charity",
    title: "STEM Education Charity Donation Match",
    category: "Impact",
    cost: 200,
    description:
      "Convert your tokens into a Nexora-matched ₹2,500 scholarship grant for under-represented STEM students.",
    policyNote: "Tax-exempt receipt issued",
  },
];

export interface TokenTransaction {
  id: string;
  date: string;
  title: string;
  detail: string;
  amount: number;
  category:
    | "Verified Skill"
    | "Quest Milestone"
    | "Streak Bonus"
    | "Leave Redeemed"
    | "Perk Redeemed"
    | "Nudge Bonus";
  status: "Completed" | "Scheduled" | "Pending Approval";
}

export const INITIAL_TOKEN_LEDGER: TokenTransaction[] = [
  {
    id: "tx-1",
    date: "28 Nov 2026",
    title: "12-Day Learning Streak Milestone",
    detail: "Consistent verified study on Python & ML Specialization",
    amount: 100,
    category: "Streak Bonus",
    status: "Completed",
  },
  {
    id: "tx-2",
    date: "15 Oct 2026",
    title: "Generative AI & LLMs Certified (Level 2)",
    detail: "Credential verified via Nexora Academy",
    amount: 160,
    category: "Verified Skill",
    status: "Completed",
  },
  {
    id: "tx-3",
    date: "28 Sep 2026",
    title: "Spring Boot Verified via Project Evidence (L4)",
    detail: "Helios Bank Core Banking API Modernisation",
    amount: 185,
    category: "Verified Skill",
    status: "Completed",
  },
  {
    id: "tx-4",
    date: "12 Aug 2026",
    title: "Problem Solving Skills Assessment (L4)",
    detail: "Independently assessed · +175 SVT",
    amount: 175,
    category: "Verified Skill",
    status: "Completed",
  },
];

/* ---------------- Multi-employee Cohort (All 20 Profiled Nexora Employees) ---------------- */

export interface EmployeeProfile {
  id: string;
  name: string;
  initials: string;
  roleId: string;
  role: string;
  grade: string;
  dept: string;
  location: string;
  workMode: string;
  managerId: string;
  manager: string;
  experienceYears: number;
  tenureYears: number;
  perfRating: number;
  potentialRating: string;
  attritionRisk: string;
  billableStatus: string;
  updated: string;
  targetRole: string;
  skills: { name: string; skillId: string; level: number; verified: boolean }[];
  competencies: string[];
  activeQuest?: string;
  questProgress?: number;
}

export const TEAM_COHORT: EmployeeProfile[] = NEXORA_EMPLOYEES.map((emp) => {
  const detail = getEmployeeDetail(emp.employeeId);
  const empSkills = buildSkillsForEmployee(emp.employeeId);
  const inProg = NEXORA_LEARNING_HISTORY.filter(
    (h) => h.employeeId === emp.employeeId && h.status === "In progress",
  );
  const completedHist = NEXORA_LEARNING_HISTORY.filter(
    (h) => h.employeeId === emp.employeeId && h.status === "Completed",
  );
  const role = ROLE_BY_ID.get(emp.roleId);
  return {
    id: emp.employeeId,
    name: emp.fullName,
    initials: initialsFor(emp.fullName),
    roleId: emp.roleId,
    role: emp.jobTitle,
    grade: emp.grade,
    dept: emp.businessUnit,
    location: emp.location,
    workMode: emp.workMode,
    managerId: emp.managerId,
    manager: detail.manager,
    experienceYears: emp.totalExperienceYrs,
    tenureYears: emp.tenureYears,
    perfRating: emp.perfRatingFy26,
    potentialRating: emp.potentialRating,
    attritionRisk: emp.attritionRisk,
    billableStatus: emp.billableStatus,
    updated: emp.lastProfileUpdate,
    targetRole: detail.targetRole,
    skills: empSkills.map((s) => ({
      name: s.name,
      skillId: s.skillId ?? s.id,
      level: s.level,
      verified: s.validation === "Manager verified" || s.validation === "Independently assessed",
    })),
    competencies: competenciesForRole(role?.jobFamily ?? "", emp.businessUnit),
    ...(inProg.length > 0
      ? {
          activeQuest: `${detail.targetRole} Path`,
          questProgress: Math.min(
            90,
            Math.round(
              (completedHist.length / Math.max(1, completedHist.length + inProg.length)) * 100,
            ),
          ),
        }
      : {}),
  };
});

/* ---------------- HR Workforce Analytics (Derived Directly from Nexora Dataset) ---------------- */

const totalValidatedSkillRows = NEXORA_EMPLOYEE_SKILLS.filter(
  (s) => s.validatedLevel !== null,
).length;
const verifiedSharePct = Math.round(
  (totalValidatedSkillRows / Math.max(1, NEXORA_EMPLOYEE_SKILLS.length)) * 100,
);
const criticalOrgGaps = NEXORA_SKILL_GAP_ORG.filter((g) => g.priority === "Critical");
const totalOpenReqs = NEXORA_JOB_DESCRIPTIONS.reduce((s, j) => s + j.openRequisitions, 0);

export const WORKFORCE_KPIS = {
  employees: NEXORA_META.totalOrgHeadcount,
  profiledEmployees: NEXORA_EMPLOYEES.length,
  skillsTracked: NEXORA_SKILL_TAXONOMY.length,
  passportCompletion: 94,
  verifiedShare: verifiedSharePct,
  criticalGaps: criticalOrgGaps.length,
  openRequisitions: totalOpenReqs,
  mobilityReady: 65,
};

export const SKILLS_BY_CATEGORY = CATEGORIES.map((cat) => {
  const inCat = NEXORA_SKILL_TAXONOMY.filter((s) => mapSkillCategory(s) === cat);
  const catIds = new Set(inCat.map((s) => s.skillId));
  const empRows = NEXORA_EMPLOYEE_SKILLS.filter((es) => catIds.has(es.skillId));
  const valRows = empRows.filter((es) => es.validatedLevel !== null);
  return {
    category: cat,
    skills: inCat.length,
    records: empRows.length,
    verified: valRows.length,
  };
});

export const PROFICIENCY_DISTRIBUTION = [1, 2, 3, 4, 5].map((lvl) => {
  const count = NEXORA_EMPLOYEE_SKILLS.filter((s) => s.effectiveLevel === lvl).length;
  return {
    level: `L${lvl}`,
    label: levelName(lvl),
    count,
    share: Math.round((count / Math.max(1, NEXORA_EMPLOYEE_SKILLS.length)) * 100),
  };
});

export const UPDATE_ACTIVITY = (() => {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((m) => {
    const inMonth = NEXORA_PROFILE_UPDATES.filter((u) => u.updateDate.includes(`-${m}-`));
    const approved = inMonth.filter((u) => u.approvalStatus === "Approved").length;
    return {
      month: m,
      updates: inMonth.length,
      verified: approved,
    };
  });
})();

export const WORKFORCE_RISKS = criticalOrgGaps.slice(0, 6).map((g) => ({
  skillId: g.skillId,
  title: g.skillName,
  detail: `${g.currentProficientFteL3Plus} L3+ FTE today vs ${g.requiredFteH3} required by H3 (${g.gapH3} FTE, ${g.gapH3Pct}%) · Market +${g.marketGrowthYoY}% YoY`,
  severity: g.gapH3Pct <= -60 ? ("critical" as const) : ("high" as const),
  gapH3: g.gapH3,
}));

export const EMERGING_SKILLS = NEXORA_EMERGING_SKILLS.slice(0, 8).map((e) => {
  const gap = SKILL_GAP_BY_ID.get(e.skillId);
  return {
    skillId: e.skillId,
    name: e.skillName,
    stage: e.stage,
    growth: Math.round(e.marketDemandGrowthYoY),
    internalGrowthH3: Math.round(e.internalDemandGrowthH3),
    holders: gap?.currentProficientFteL3Plus ?? e.internalSupplySample,
    weeksL1ToL3: e.weeksL1ToL3,
    horizon: e.horizonOfPeakNeed,
  };
});

export const INVENTORY = NEXORA_SKILL_TAXONOMY.map((s) => {
  const gap = SKILL_GAP_BY_ID.get(s.skillId);
  const market = MARKET_SKILL_BY_ID.get(s.skillId);
  const empRows = NEXORA_EMPLOYEE_SKILLS.filter((es) => es.skillId === s.skillId);
  const avg =
    empRows.length > 0
      ? Number((empRows.reduce((a, b) => a + b.effectiveLevel, 0) / empRows.length).toFixed(1))
      : 3.0;
  const verPct =
    empRows.length > 0
      ? Math.round(
          (empRows.filter((es) => es.validatedLevel !== null).length / empRows.length) * 100,
        )
      : 85;
  const trend: "Critical" | "Rising" | "Stable" | "Declining" =
    gap?.priority === "Critical"
      ? "Critical"
      : s.lifecycleStage === "Declining"
        ? "Declining"
        : s.lifecycleStage === "Emerging" || s.lifecycleStage === "Growing"
          ? "Rising"
          : "Stable";

  return {
    id: s.skillId,
    name: s.skillName,
    category: mapSkillCategory(s),
    subCategory: s.subCategory,
    classification: s.skillType === "Soft" ? "Behavioural" : "Technical",
    lifecycleStage: s.lifecycleStage,
    holders: gap?.currentProficientFteL3Plus ?? 0,
    requiredH3: gap?.requiredFteH3 ?? 0,
    gapH3: gap?.gapH3 ?? 0,
    gapH3Pct: gap?.gapH3Pct ?? 0,
    avg,
    verified: verPct,
    trend,
    priority: gap?.priority ?? "Low",
    marketGrowthYoY: market?.jobPostingsGrowthYoY ?? gap?.marketGrowthYoY ?? 0,
    payPremiumPct: market?.payPremiumPct ?? 0,
    scarcityIndex: market?.scarcityIndex ?? 5,
    owner: s.skillOwner,
  };
});

export const COMPETENCY_INVENTORY = NEXORA_STRATEGIC_GOALS.map((g, idx) => ({
  id: `CMP-0${idx + 1}`,
  goalId: g.goalId,
  name: g.goalType,
  strategicGoal: g.strategicGoal,
  description: g.workforceImplication,
  skills: g.capabilityNames,
  indicators: [`KPI: ${g.kpi} (${g.baselineFy27} → ${g.target} by ${g.targetHorizon})`],
  roles: NEXORA_WORKFORCE_DEMAND.filter((d) => d.primaryDriverGoal === g.goalId).map(
    (d) => d.jobTitle,
  ),
  criteria: `Owner: ${g.goalOwner} · Reviewed ${g.lastReviewed}`,
}));

export const CAPABILITY_INVENTORY = NEXORA_STRATEGIC_GOALS.map((g) => {
  const gaps = g.requiredCapabilityIds
    .map((id) => SKILL_GAP_BY_ID.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const headcountCurrent = gaps.reduce((s, x) => s + x.currentProficientFteL3Plus, 0);
  const headcountNeeded = gaps.reduce((s, x) => s + x.requiredFteH3, 0);
  const currentCoverage =
    headcountNeeded > 0
      ? Math.min(100, Math.round((headcountCurrent / headcountNeeded) * 100))
      : 75;
  return {
    id: g.goalId,
    name: g.strategicGoal,
    businessFunction: g.goalOwner,
    strategicObjective: `${g.kpi}: ${g.baselineFy27} → ${g.target} (${g.targetHorizon}) · ${g.workforceImplication}`,
    competencies: g.capabilityNames,
    currentCoverage,
    futureRequirement: 95,
    headcountCurrent,
    headcountNeeded,
  };
});

export const PEOPLE = NEXORA_EMPLOYEES.map((emp) => {
  const empSkills = NEXORA_EMPLOYEE_SKILLS.filter((s) => s.employeeId === emp.employeeId);
  const verified = empSkills.filter((s) => s.validatedLevel !== null).length;
  const roleReqs = NEXORA_ROLE_SKILL_REQS.filter((r) => r.roleId === emp.roleId);
  let num = 0;
  let den = 0;
  roleReqs.forEach((rq) => {
    den += rq.weight;
    const held = empSkills.find((s) => s.skillId === rq.skillId);
    const eff = held?.effectiveLevel ?? 0;
    num += rq.weight * Math.min(1, eff / Math.max(1, rq.requiredLevel));
  });
  const readiness = den > 0 ? Math.round((num / den) * 100) : 75;
  return {
    id: emp.employeeId,
    name: emp.fullName,
    role: emp.jobTitle,
    grade: emp.grade,
    dept: emp.businessUnit,
    location: emp.location,
    workMode: emp.workMode,
    perfRating: emp.perfRatingFy26,
    potential: emp.potentialRating,
    attritionRisk: emp.attritionRisk,
    billableStatus: emp.billableStatus,
    skills: empSkills.length,
    verified,
    readiness,
    updated: emp.lastProfileUpdate,
  };
});

export const HEATMAP_SKILLS = [
  "Generative AI & LLMs",
  "RAG",
  "Agentic AI",
  "MLOps / LLMOps",
  "Cloud Security",
  "Kubernetes",
];

const HEATMAP_SKILL_IDS = ["SK024", "SK026", "SK027", "SK028", "SK030", "SK012"];

export const HEATMAP = [
  "Digital Engineering",
  "Data & AI",
  "Cloud & Infrastructure",
  "Cybersecurity",
  "Intelligent Automation",
  "Delivery & Consulting",
  "BPM / ITeS",
].map((bu) => {
  const buRoles = NEXORA_ROLES.filter((r) => r.businessUnit === bu);
  const buRoleIds = new Set(buRoles.map((r) => r.roleId));
  const headcount = NEXORA_WORKFORCE_SUPPLY.filter((w) => buRoleIds.has(w.roleId)).reduce(
    (s, w) => s + w.currentHeadcountH0,
    0,
  );
  const cells = HEATMAP_SKILL_IDS.map((skId) => {
    const requiredInBu = NEXORA_ROLE_SKILL_REQS.some(
      (rq) => buRoleIds.has(rq.roleId) && rq.skillId === skId,
    );
    const gap = SKILL_GAP_BY_ID.get(skId);
    if (!requiredInBu) {
      return bu === "BPM / ITeS" && skId === "SK027" ? 2 : 0;
    }
    if ((gap?.gapH3Pct ?? 0) <= -65) return 3;
    if ((gap?.gapH3Pct ?? 0) <= -40) return 2;
    return 1;
  });
  return { dept: bu, headcount, cells };
});

export const DEMAND_SUPPLY = NEXORA_SKILL_GAP_ORG.filter(
  (g) => g.priority === "Critical" || g.priority === "High",
)
  .sort((a, b) => a.gapH3 - b.gapH3)
  .slice(0, 8)
  .map((g) => ({
    skillId: g.skillId,
    skill: g.skillName
      .replace("Retrieval-Augmented Generation (RAG)", "RAG")
      .replace("Agentic AI Frameworks", "Agentic AI")
      .replace("Generative AI & LLMs", "GenAI & LLMs")
      .replace("Responsible AI & AI Governance", "Responsible AI")
      .replace("Terraform / Infrastructure as Code", "Terraform / IaC")
      .replace("Observability & SRE Practices", "Observability/SRE"),
    fullName: g.skillName,
    supply: g.currentProficientFteL3Plus,
    demandH1: g.requiredFteH1,
    demand: g.requiredFteH3,
    gapH3: g.gapH3,
    priority: g.priority,
  }));

export const GAP_ACTIONS = [
  {
    title: "Scale GenAI, RAG & Agentic AI Academy (SG01)",
    targetSkill: "Generative AI & LLMs",
    detail:
      "Reskill Senior Software Engineers & Data Engineers via Python → ML → GenAI → RAG Skill Routes to close -315 FTE RAG and -170 FTE Agentic AI gaps by H3.",
    impact: "300+ internal practitioners",
    tokenBonus: 120,
  },
  {
    title: "Accelerate MLOps & Kubernetes Readiness (SG02)",
    targetSkill: "MLOps / LLMOps",
    detail:
      "Nudge Cloud & DevOps engineers with CI/CD L3+ onto MLOps & Terraform pathways (0.60 adjacency, 10 wks).",
    impact: "Closes 45% of H3 shortage",
    tokenBonus: 100,
  },
  {
    title: "BPM Automation & RPA → Agentic AI Transition (SG03)",
    targetSkill: "Agentic AI Frameworks",
    detail:
      "Redeploy surplus BPM Process Associates & RPA Developers into Intelligent Automation & QA roles via guided Career Quests.",
    impact: "400+ redeployable FTEs",
    tokenBonus: 90,
  },
  {
    title: "Cloud Security & Zero Trust Hardening Sprint (SG05)",
    targetSkill: "Cloud Security",
    detail:
      "Cross-skill AWS/Azure Cloud Engineers into Cloud Security & Identity/Zero Trust to close -118 FTE H3 shortage.",
    impact: "Critical BFSI compliance",
    tokenBonus: 100,
  },
];

export const FRAMEWORK = NEXORA_ROLES.map((r) => {
  const sup = NEXORA_WORKFORCE_SUPPLY.find((w) => w.roleId === r.roleId);
  const reqs = NEXORA_ROLE_SKILL_REQS.filter((rq) => rq.roleId === r.roleId);
  return {
    roleId: r.roleId,
    role: r.jobTitle,
    family: r.businessUnit,
    jobFamily: r.jobFamily,
    level: r.grade,
    scenarioGroup: r.scenarioGroup,
    critical: r.criticalRole,
    emerging: r.emergingRole,
    holders: sup?.currentHeadcountH0 ?? 0,
    skills: reqs.map((rq) => [rq.skillName, rq.requiredLevel, rq.importance] as const),
  };
});

export const COMPETENCY_MAP = NEXORA_STRATEGIC_GOALS.map((g) => ({
  competency: `${g.goalId}: ${g.goalType}`,
  capability: g.strategicGoal,
  skills: [...g.capabilityNames],
}));

/* ---------------- Predictive Workforce Planning (Nexora Horizons & Scenarios S1–S4) ---------------- */

export type ForecastHorizon = "H0" | "H1" | "H2" | "H3";
export type ScenarioKey = "S1" | "S2" | "S3" | "S4";

export interface WorkforceScenario {
  key: ScenarioKey;
  label: string;
  name: string;
  summary: string;
  demandChanges: Record<string, number>;
  attritionMultiplier: number;
  reskillShare: number;
  externalHiringLeadTimeWeeks: number;
  topRisingSkills: string[];
  surplusSkills: string[];
  confidence: "High" | "Medium" | "Illustrative Model";
  assumptions: string[];
}

export const WORKFORCE_SCENARIOS: WorkforceScenario[] = NEXORA_SCENARIO_INPUTS.map((sc) => ({
  key: sc.id,
  label: sc.label,
  name: sc.name,
  summary: sc.narrative,
  demandChanges: sc.demandChanges,
  attritionMultiplier: sc.attritionMultiplier,
  reskillShare: sc.reskillingConversionPct / 100,
  externalHiringLeadTimeWeeks: sc.externalHiringLeadTimeWeeks,
  topRisingSkills:
    sc.id === "S2"
      ? ["Generative AI & LLMs", "RAG", "Agentic AI Frameworks", "MLOps / LLMOps"]
      : sc.id === "S4"
        ? ["Agentic AI Frameworks", "Process Mining", "RPA (UiPath)", "Cloud Security"]
        : sc.id === "S3"
          ? ["Cloud Security", "Data Governance & Quality", "SQL", "AWS"]
          : ["Generative AI & LLMs", "AWS", "Kubernetes", "Cloud Security"],
  surplusSkills:
    sc.id === "S4"
      ? ["Manual BPM Processing", "C# / .NET", "Routine QA"]
      : sc.id === "S2"
        ? ["C# / .NET", "Manual BPM Processing"]
        : ["C# / .NET"],
  confidence: sc.id === "S1" ? "High" : "Medium",
  assumptions: [
    `Attrition multiplier: ${sc.attritionMultiplier.toFixed(2)}x baseline`,
    `Surplus reskilling conversion: ${sc.reskillingConversionPct}%`,
    `External hiring lead time: ${sc.externalHiringLeadTimeWeeks} weeks`,
    `AI & Data H3 demand delta: ${sc.demandChanges["AI & Data"]! >= 0 ? "+" : ""}${sc.demandChanges["AI & Data"]}% · BPM / ITeS: ${sc.demandChanges["BPM / ITeS"]}%`,
  ],
}));

/* ---------------- Survey Pulse Summary (Pulse Q3 FY27) ---------------- */

export const SURVEY_SUMMARY = (() => {
  const n = NEXORA_SURVEYS.length || 1;
  const avg = (fn: (s: (typeof NEXORA_SURVEYS)[number]) => number) =>
    Number((NEXORA_SURVEYS.reduce((a, b) => a + fn(b), 0) / n).toFixed(1));
  const promoters = NEXORA_SURVEYS.filter((s) => s.eNps >= 9).length;
  const detractors = NEXORA_SURVEYS.filter((s) => s.eNps <= 6).length;
  const eNpsScore = Math.round(((promoters - detractors) / n) * 100);
  const stayYes = NEXORA_SURVEYS.filter((s) => s.intentToStay12m === "Yes").length;
  return {
    wave: "Pulse Q3 FY27",
    respondents: NEXORA_SURVEYS.length,
    engagement: avg((s) => s.engagement),
    careerClarity: avg((s) => s.careerGrowthClarity),
    learningOpps: avg((s) => s.learningOpportunities),
    managerSupport: avg((s) => s.managerSupport),
    aiReadiness: avg((s) => s.aiToolReadiness),
    reskillWillingness: avg((s) => s.willingnessToReskill),
    avgLearningHoursPerWeek: avg((s) => s.hoursPerWeekForLearning),
    eNpsScore,
    intentToStayPct: Math.round((stayYes / n) * 100),
  };
})();
