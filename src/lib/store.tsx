import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  COMPETENCY_MAP,
  DEFAULT_EMPLOYEE_ID,
  INITIAL_COURSES,
  INITIAL_QUESTS,
  INITIAL_TOKEN_LEDGER,
  INITIAL_VACANCIES,
  NEXORA_EMPLOYEES,
  NEXORA_EMPLOYEE_SKILLS,
  NEXORA_SKILL_TAXONOMY,
  TEAM_COHORT,
  TOKEN_REWARDS,
  buildSkillsByEmployeeMap,
  getEmployeeDetail,
  getEmployeeHistory,
  mapSkillCategory,
  type CareerQuest,
  type Category,
  type CourseItem,
  type InternalVacancy,
  type RichEmployeeInfo,
  type Skill,
  type TokenTransaction,
} from "./skillverse-data";
import { buildGeneratedQuest, computeJobMatch, toMinimalSkills } from "./matching";
import {
  INITIAL_ADJACENCY_MASTER,
  INITIAL_EMPLOYEE_INTERESTS,
  INITIAL_INDUSTRY_SOURCES,
  INITIAL_PEER_PROFILES,
  INITIAL_TRANSITION_INVITATIONS,
  INITIAL_TRANSITION_OUTCOMES,
  buildSkillTransitionQuest,
  type IndustrySource,
  type InterestStatus,
  type PeerOrgProfile,
  type SkillAdjacencyRelation,
  type TransitionFeasibilityAssessment,
  type TransitionInvitation,
  type TransitionOutcomeRecord,
} from "./transition-intelligence";

export interface SkillDraft {
  id?: string;
  name: string;
  category: Category;
  level: number;
  years: number;
  months: number;
  acquired: string;
  applied: string;
  project: string;
  evidence: string;
  fileName: string;
  interest: boolean;
}

export interface Submission {
  id: string;
  employeeId?: string;
  employee: string;
  role: string;
  managerId?: string;
  skill: string;
  category: Category;
  level: number;
  evidence: string;
  submitted: string;
  status: "pending" | "approved" | "returned";
  skillId?: string;
  feedback?: string;
}

export interface SaveResult {
  added: number;
  updated: number;
  awaiting: number;
  xp: number;
}

export interface InternalApplication {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  department: string;
  employeeId?: string;
  employeeName: string;
  employeeRole: string;
  matchScore: number;
  matchCategory: "Ready Now" | "Near Ready" | "Development Opportunity";
  appliedDate: string;
  status: "Applied" | "Under Review" | "Interview" | "Offer";
  coverNote: string;
}

export interface AppNotification {
  id: string;
  audience: "employee" | "hr" | "ld" | "manager" | "recruiter";
  category: "vacancy" | "nudge" | "validation" | "quest" | "tokens" | "reassessment";
  title: string;
  detail: string;
  tone: "warning" | "success" | "info";
  date: string;
  read: boolean;
  linkTo?: string;
  dedupeKey?: string;
}

export interface NotificationPrefs {
  vacancyAlerts: boolean;
  upskillingNudges: boolean;
  questMilestones: boolean;
  validationUpdates: boolean;
  tokenRewards: boolean;
}

export interface CompetencyMappingRow {
  competency: string;
  capability: string;
  skills: string[];
}

export interface HistoryEntry {
  date: string;
  title: string;
  detail: string;
}

export interface NewVacancyDraft {
  title: string;
  department: string;
  location: string;
  manager: string;
  employmentType: "Full-time" | "Internal Secondment" | "Project Rotation";
  openings: number;
  deadline: string;
  experienceReq: string;
  description: string;
  requiredCompetencies: string[];
  skills: { name: string; target: number; required: boolean }[];
}

export interface NudgeDraft {
  recipientName: string;
  fromRole: "HR Admin" | "Manager";
  skillName: string;
  message: string;
  tokenBonus: number;
}

interface Store {
  /* Active Employee Switcher (All 20 Nexora Employees) */
  activeEmployeeId: string;
  activeEmployee: RichEmployeeInfo;
  setActiveEmployeeId: (employeeId: string) => void;
  skillsByEmployee: Record<string, Skill[]>;

  /* Core Employee & Passport */
  skills: Skill[];
  xp: number;
  streak: number;
  lastUpdated: string;
  targetRole: string;
  setTargetRole: (role: string) => void;
  history: HistoryEntry[];
  submissions: Submission[];
  completed: string[];
  leaderboardOptIn: boolean;
  setLeaderboardOptIn: (v: boolean) => void;
  saveSkills: (drafts: SkillDraft[]) => SaveResult;
  decide: (id: string, status: "approved" | "returned", feedback?: string) => void;
  complete: (id: string, xp: number, tokens?: number) => void;

  /* Internal Talent Marketplace */
  vacancies: InternalVacancy[];
  savedVacancies: string[];
  applications: InternalApplication[];
  toggleSaveVacancy: (vacancyId: string) => void;
  applyToVacancy: (vacancyId: string, coverNote: string) => { ok: boolean; reason?: string };
  publishVacancy: (draft: NewVacancyDraft) => { vacancy: InternalVacancy; notifiedCount: number };
  updateApplicationStatus: (appId: string, status: InternalApplication["status"]) => void;

  /* Career Quests & L&D */
  quests: CareerQuest[];
  courses: CourseItem[];
  startQuestForRole: (
    targetRole: string,
    requiredSkills: { name: string; target: number }[],
    vacancyId?: string,
  ) => CareerQuest;
  enrolQuest: (questId: string) => void;
  approveQuestPlan: (questId: string, mentor?: string) => void;
  completeQuestMilestone: (questId: string, milestoneId: string, evidenceText?: string) => void;
  validateQuestAssessment: (questId: string, score: number, approved: boolean) => void;
  addCourse: (
    course: Omit<CourseItem, "id" | "enrolments" | "completionRate" | "effectiveness">,
  ) => void;

  /* SkillVerse Token Economy */
  tokens: number;
  tokenLedger: TokenTransaction[];
  redeemReward: (rewardId: string, scheduledDate?: string) => { ok: boolean; message: string };

  /* Notifications & Nudges */
  notifications: AppNotification[];
  notificationPrefs: NotificationPrefs;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  markNotificationRead: (id: string) => void;
  markAllRead: (audience: AppNotification["audience"]) => void;
  sendNudge: (draft: NudgeDraft) => void;

  /* Competency Framework Mapping */
  competencyMap: CompetencyMappingRow[];
  addSkillToCompetency: (competency: string, skillName: string) => void;
  addCompetencyRow: (row: CompetencyMappingRow) => void;

  /* Skill Adjacency & Workforce Transition Intelligence */
  adjacencyList: SkillAdjacencyRelation[];
  addAdjacency: (rel: Omit<SkillAdjacencyRelation, "id">) => SkillAdjacencyRelation;
  updateAdjacency: (id: string, patch: Partial<SkillAdjacencyRelation>) => void;
  deleteAdjacency: (id: string) => void;
  transitionInvitations: TransitionInvitation[];
  sendTransitionInvitation: (params: {
    assessments: TransitionFeasibilityAssessment[];
    note: string;
    sentBy: "HR Admin" | "Manager";
    includeQuestRecommendation?: boolean;
  }) => { sentCount: number; skippedDuplicates: number };
  employeeInterests: Record<string, InterestStatus>;
  respondToTransition: (
    employeeId: string,
    targetSkill: string,
    response: "interested" | "declined",
  ) => void;
  transitionOutcomes: TransitionOutcomeRecord[];
  startTransitionQuest: (
    assessment: TransitionFeasibilityAssessment,
    relation: SkillAdjacencyRelation,
    mentor?: string,
  ) => CareerQuest;
  industrySources: IndustrySource[];
  addIndustrySource: (source: Omit<IndustrySource, "id">) => void;
  peerOrganisations: PeerOrgProfile[];
  addPeerOrganisation: (peer: Omit<PeerOrgProfile, "id">) => void;

  /* Demo Helper */
  resetDemo: () => void;
}

const STORAGE_KEY = "skillverse_nexora_v3";

const SKILL_TAX_BY_ID = new Map(NEXORA_SKILL_TAXONOMY.map((s) => [s.skillId, s]));
const EMP_BY_ID = new Map(NEXORA_EMPLOYEES.map((e) => [e.employeeId, e]));

// Seed real pending validations directly from the 22 "Not yet validated" rows in Nexora Employee_Skills!
const SEED_SUBMISSIONS: Submission[] = NEXORA_EMPLOYEE_SKILLS.filter(
  (es) => es.validationMethod === "Not yet validated" || es.validatedLevel === null,
)
  .slice(0, 12)
  .map((es) => {
    const emp = EMP_BY_ID.get(es.employeeId);
    const def = SKILL_TAX_BY_ID.get(es.skillId);
    return {
      id: `sub-${es.empSkillId.toLowerCase()}`,
      employeeId: es.employeeId,
      employee: emp?.fullName ?? es.employeeId,
      role: emp?.jobTitle ?? "Engineer",
      ...(emp?.managerId ? { managerId: emp.managerId } : {}),
      skill: es.skillName,
      category: mapSkillCategory(def),
      level: es.effectiveLevel,
      evidence: `Self-reported L${es.selfReportedLevel}${es.managerAssessedLevel ? ` · Manager pre-assessed L${es.managerAssessedLevel}` : ""} · ${es.yearsExperience} yrs experience (${es.dataSource})`,
      submitted: es.lastUpdated,
      status: "pending",
      skillId: es.empSkillId,
    };
  });

const SEED_APPLICATIONS: InternalApplication[] = [
  {
    id: "app-nx-1",
    vacancyId: "vac-r10",
    vacancyTitle: "ML / GenAI Engineer",
    department: "Data & AI",
    employeeId: "NX10003",
    employeeName: "Priya Nair",
    employeeRole: "Data Engineer",
    matchScore: 76,
    matchCategory: "Near Ready",
    appliedDate: "28 Nov 2026",
    status: "Interview",
    coverNote:
      "Built Meridian Retail Real-Time Lakehouse pipelines in Python & Spark; ready to transition into GenAI & RAG engineering.",
  },
  {
    id: "app-nx-2",
    vacancyId: "vac-r05",
    vacancyTitle: "Cloud Engineer",
    department: "Cloud & Infrastructure",
    employeeId: "NX10002",
    employeeName: "Rohan Mehta",
    employeeRole: "Software Engineer",
    matchScore: 68,
    matchCategory: "Near Ready",
    appliedDate: "24 Nov 2026",
    status: "Under Review",
    coverNote:
      "Hands-on AWS, Docker and CI/CD experience from Helios Bank API Modernisation; completing Kubernetes CKA prep.",
  },
  {
    id: "app-nx-3",
    vacancyId: "vac-r06",
    vacancyTitle: "Cloud Architect",
    department: "Cloud & Infrastructure",
    employeeId: "NX10006",
    employeeName: "Arjun Reddy",
    employeeRole: "Cloud Engineer",
    matchScore: 81,
    matchCategory: "Ready Now",
    appliedDate: "21 Nov 2026",
    status: "Under Review",
    coverNote:
      "Leading multi-cloud landing zone automation (AWS, Azure, Terraform, Kubernetes) on Vertex Energy Cloud Migration.",
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n-nx-1",
    audience: "employee",
    category: "vacancy",
    title: "35 openings in ML / GenAI Engineer (Data & AI)",
    detail:
      "Matches your #1 career interest · Close RAG & MLOps gaps via your active Career Quest to reach Ready Now (≥80%).",
    tone: "info",
    date: "01 Dec 2026",
    read: false,
    linkTo: "/employee/marketplace",
    dedupeKey: "vac-r10",
  },
  {
    id: "n-nx-2",
    audience: "employee",
    category: "vacancy",
    title: "Ready Now match: Technical Lead (Digital Engineering)",
    detail:
      "10 open requisitions · Strong alignment across Java, Spring Boot, Microservices & Agile.",
    tone: "success",
    date: "29 Nov 2026",
    read: false,
    linkTo: "/employee/marketplace",
    dedupeKey: "vac-r04",
  },
  {
    id: "n-nx-3",
    audience: "employee",
    category: "nudge",
    title: "Upskilling Nudge: Python → ML → GenAI → RAG Skill Route",
    detail:
      "Complete your ML / GenAI Engineer Career Quest to earn +380 SVT tokens (redeemable for paid leave).",
    tone: "info",
    date: "27 Nov 2026",
    read: false,
    linkTo: "/employee/tree",
  },
  {
    id: "n-nx-4",
    audience: "employee",
    category: "reassessment",
    title: "Java (Level 4) awaiting formal validation",
    detail:
      "Currently self-reported / manager pre-assessed — submit Helios Bank project proof for +120 SVT.",
    tone: "warning",
    date: "20 Nov 2026",
    read: false,
    linkTo: "/employee/update",
  },
  {
    id: "n-hr-1",
    audience: "hr",
    category: "validation",
    title: `${SEED_SUBMISSIONS.length} unvalidated skills queued across Nexora sample`,
    detail: "Includes Ananya Iyer (Java L4) and 11 other employee skills awaiting validation.",
    tone: "warning",
    date: "01 Dec 2026",
    read: false,
    linkTo: "/hr/validations",
  },
  {
    id: "n-hr-2",
    audience: "hr",
    category: "nudge",
    title: "12 critical org-wide skill gaps projected by H3 (FY29-30)",
    detail: "RAG (-315 FTE), Agentic AI (-170 FTE), and MLOps (-150 FTE) need Build + Buy plans.",
    tone: "info",
    date: "01 Dec 2026",
    read: false,
    linkTo: "/hr/forecasting",
  },
  {
    id: "n-ld-1",
    audience: "ld",
    category: "quest",
    title: "Priya Nair submitted Data Engineer → ML / GenAI Engineer Quest",
    detail:
      "Review Nexora Academy course sequence (C003, C016, C017) and approve development plan.",
    tone: "info",
    date: "30 Nov 2026",
    read: false,
    linkTo: "/ld/quests",
  },
  {
    id: "n-mgr-1",
    audience: "manager",
    category: "validation",
    title: "Ananya Iyer's Java (Level 4) requires validation sign-off",
    detail: "Confirm project evidence from Helios Bank API Modernisation to award +120 SVT.",
    tone: "warning",
    date: "01 Dec 2026",
    read: false,
    linkTo: "/manager",
  },
  {
    id: "n-rec-1",
    audience: "recruiter",
    category: "vacancy",
    title: "3 internal candidates applied across 335 open requisitions",
    detail:
      "Review Nexora Role Fit scores & Build-vs-Buy signals before opening external agencies.",
    tone: "success",
    date: "28 Nov 2026",
    read: false,
    linkTo: "/recruiter",
  },
];

const DEFAULT_PREFS: NotificationPrefs = {
  vacancyAlerts: true,
  upskillingNudges: true,
  questMilestones: true,
  validationUpdates: true,
  tokenRewards: true,
};

const StoreContext = createContext<Store | null>(null);

function today() {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [activeEmployeeId, setActiveEmployeeIdState] = useState<string>(DEFAULT_EMPLOYEE_ID);
  const [skillsByEmployee, setSkillsByEmployee] = useState<Record<string, Skill[]>>(() =>
    buildSkillsByEmployeeMap(),
  );
  const [xp, setXp] = useState(2480);
  const [lastUpdated, setLastUpdated] = useState("01 Dec 2026");
  const [targetRoleByEmp, setTargetRoleByEmp] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    NEXORA_EMPLOYEES.forEach((e) => {
      map[e.employeeId] = getEmployeeDetail(e.employeeId).targetRole;
    });
    return map;
  });
  const [historyByEmp, setHistoryByEmp] = useState<Record<string, HistoryEntry[]>>(() => {
    const map: Record<string, HistoryEntry[]> = {};
    NEXORA_EMPLOYEES.forEach((e) => {
      map[e.employeeId] = getEmployeeHistory(e.employeeId);
    });
    return map;
  });
  const [submissions, setSubmissions] = useState<Submission[]>(SEED_SUBMISSIONS);
  const [completed, setCompleted] = useState<string[]>([]);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(true);

  const [vacancies, setVacancies] = useState<InternalVacancy[]>(INITIAL_VACANCIES);
  const [savedVacancies, setSavedVacancies] = useState<string[]>(["vac-r10", "vac-r18"]);
  const [applications, setApplications] = useState<InternalApplication[]>(SEED_APPLICATIONS);

  const [quests, setQuests] = useState<CareerQuest[]>(INITIAL_QUESTS);
  const [courses, setCourses] = useState<CourseItem[]>(INITIAL_COURSES);

  const [tokens, setTokens] = useState(620);
  const [tokenLedger, setTokenLedger] = useState<TokenTransaction[]>(INITIAL_TOKEN_LEDGER);

  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);

  const [competencyMap, setCompetencyMap] = useState<CompetencyMappingRow[]>(
    COMPETENCY_MAP.map((r) => ({ ...r, skills: [...r.skills] })),
  );

  /* Skill Adjacency & Workforce Transition Intelligence State */
  const [adjacencyList, setAdjacencyList] = useState<SkillAdjacencyRelation[]>(
    () => INITIAL_ADJACENCY_MASTER,
  );
  const [transitionInvitations, setTransitionInvitations] = useState<TransitionInvitation[]>(
    () => INITIAL_TRANSITION_INVITATIONS,
  );
  const [employeeInterests, setEmployeeInterests] = useState<Record<string, InterestStatus>>(
    () => ({ ...INITIAL_EMPLOYEE_INTERESTS }),
  );
  const [transitionOutcomes, setTransitionOutcomes] = useState<TransitionOutcomeRecord[]>(
    () => INITIAL_TRANSITION_OUTCOMES,
  );
  const [industrySources, setIndustrySources] = useState<IndustrySource[]>(
    () => INITIAL_INDUSTRY_SOURCES,
  );
  const [peerOrganisations, setPeerOrganisations] = useState<PeerOrgProfile[]>(
    () => INITIAL_PEER_PROFILES,
  );
  const [hydrated, setHydrated] = useState(false);

  const activeEmployee = useMemo(() => getEmployeeDetail(activeEmployeeId), [activeEmployeeId]);
  const skills = useMemo(
    () => skillsByEmployee[activeEmployeeId] ?? [],
    [skillsByEmployee, activeEmployeeId],
  );
  const targetRole = targetRoleByEmp[activeEmployeeId] ?? activeEmployee.targetRole;
  const history = useMemo(
    () => historyByEmp[activeEmployeeId] ?? [],
    [historyByEmp, activeEmployeeId],
  );

  const setActiveEmployeeId = useCallback((id: string) => {
    if (EMP_BY_ID.has(id)) {
      setActiveEmployeeIdState(id);
    }
  }, []);

  const setTargetRole = useCallback(
    (role: string) => {
      setTargetRoleByEmp((prev) => ({ ...prev, [activeEmployeeId]: role }));
    },
    [activeEmployeeId],
  );

  // Hydrate safely on client so SSR matches initial render
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          activeEmployeeId: string;
          skillsByEmployee: Record<string, Skill[]>;
          xp: number;
          lastUpdated: string;
          targetRoleByEmp: Record<string, string>;
          historyByEmp: Record<string, HistoryEntry[]>;
          submissions: Submission[];
          completed: string[];
          leaderboardOptIn: boolean;
          vacancies: InternalVacancy[];
          savedVacancies: string[];
          applications: InternalApplication[];
          quests: CareerQuest[];
          courses: CourseItem[];
          tokens: number;
          tokenLedger: TokenTransaction[];
          notifications: AppNotification[];
          notificationPrefs: NotificationPrefs;
          competencyMap: CompetencyMappingRow[];
          adjacencyList: SkillAdjacencyRelation[];
          transitionInvitations: TransitionInvitation[];
          employeeInterests: Record<string, InterestStatus>;
          transitionOutcomes: TransitionOutcomeRecord[];
          industrySources: IndustrySource[];
          peerOrganisations: PeerOrgProfile[];
        }>;
        if (parsed.activeEmployeeId && EMP_BY_ID.has(parsed.activeEmployeeId)) {
          setActiveEmployeeIdState(parsed.activeEmployeeId);
        }
        if (parsed.skillsByEmployee) setSkillsByEmployee(parsed.skillsByEmployee);
        if (typeof parsed.xp === "number") setXp(parsed.xp);
        if (parsed.lastUpdated) setLastUpdated(parsed.lastUpdated);
        if (parsed.targetRoleByEmp) setTargetRoleByEmp(parsed.targetRoleByEmp);
        if (parsed.historyByEmp) setHistoryByEmp(parsed.historyByEmp);
        if (parsed.submissions) setSubmissions(parsed.submissions);
        if (parsed.completed) setCompleted(parsed.completed);
        if (typeof parsed.leaderboardOptIn === "boolean")
          setLeaderboardOptIn(parsed.leaderboardOptIn);
        if (parsed.vacancies) setVacancies(parsed.vacancies);
        if (parsed.savedVacancies) setSavedVacancies(parsed.savedVacancies);
        if (parsed.applications) setApplications(parsed.applications);
        if (parsed.quests) setQuests(parsed.quests);
        if (parsed.courses) setCourses(parsed.courses);
        if (typeof parsed.tokens === "number") setTokens(parsed.tokens);
        if (parsed.tokenLedger) setTokenLedger(parsed.tokenLedger);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.notificationPrefs) setNotificationPrefs(parsed.notificationPrefs);
        if (parsed.competencyMap) setCompetencyMap(parsed.competencyMap);
        if (parsed.adjacencyList) setAdjacencyList(parsed.adjacencyList);
        if (parsed.transitionInvitations) setTransitionInvitations(parsed.transitionInvitations);
        if (parsed.employeeInterests) setEmployeeInterests(parsed.employeeInterests);
        if (parsed.transitionOutcomes) setTransitionOutcomes(parsed.transitionOutcomes);
        if (parsed.industrySources) setIndustrySources(parsed.industrySources);
        if (parsed.peerOrganisations) setPeerOrganisations(parsed.peerOrganisations);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeEmployeeId,
          skillsByEmployee,
          xp,
          lastUpdated,
          targetRoleByEmp,
          historyByEmp,
          submissions,
          completed,
          leaderboardOptIn,
          vacancies,
          savedVacancies,
          applications,
          quests,
          courses,
          tokens,
          tokenLedger,
          notifications,
          notificationPrefs,
          competencyMap,
          adjacencyList,
          transitionInvitations,
          employeeInterests,
          transitionOutcomes,
          industrySources,
          peerOrganisations,
        }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    activeEmployeeId,
    skillsByEmployee,
    xp,
    lastUpdated,
    targetRoleByEmp,
    historyByEmp,
    submissions,
    completed,
    leaderboardOptIn,
    vacancies,
    savedVacancies,
    applications,
    quests,
    courses,
    tokens,
    tokenLedger,
    notifications,
    notificationPrefs,
    competencyMap,
    adjacencyList,
    transitionInvitations,
    employeeInterests,
    transitionOutcomes,
    industrySources,
    peerOrganisations,
  ]);

  const pushNotification = useCallback((note: Omit<AppNotification, "id" | "date" | "read">) => {
    setNotifications((prev) => {
      if (
        note.dedupeKey &&
        prev.some((x) => x.dedupeKey === note.dedupeKey && x.audience === note.audience)
      ) {
        return prev;
      }
      return [
        {
          ...note,
          id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: today(),
          read: false,
        },
        ...prev,
      ];
    });
  }, []);

  const creditTokens = useCallback(
    (amount: number, title: string, detail: string, category: TokenTransaction["category"]) => {
      if (amount <= 0) return;
      setTokens((v) => v + amount);
      setTokenLedger((prev) => [
        {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: today(),
          title,
          detail,
          amount,
          category,
          status: "Completed",
        },
        ...prev,
      ]);
    },
    [],
  );

  const saveSkills = useCallback(
    (drafts: SkillDraft[]): SaveResult => {
      const date = today();
      const stamp = Date.now();
      const next = [...skills];
      const newSubs: Submission[] = [];
      const newHist: HistoryEntry[] = [];
      let added = 0;
      let updated = 0;
      drafts.forEach((d, i) => {
        const evidence = [d.evidence, d.fileName].filter(Boolean).join(" · ");
        const existingIdx = next.findIndex(
          (k) => k.id === d.id || k.name.toLowerCase() === d.name.trim().toLowerCase(),
        );
        const skill: Skill = {
          id: existingIdx >= 0 ? (next[existingIdx]?.id ?? `s-${stamp}-${i}`) : `s-${stamp}-${i}`,
          name: d.name.trim(),
          category: d.category,
          level: d.level,
          // Self-declared skill must NEVER automatically become verified
          validation: evidence ? "Evidence submitted" : "Self-declared",
          months: d.years * 12 + d.months,
          acquired: d.acquired,
          applied: d.applied,
          project: d.project,
          evidence,
          interest: d.interest,
          updated: date,
        };
        if (existingIdx >= 0) {
          next[existingIdx] = skill;
          updated += 1;
        } else {
          next.push(skill);
          added += 1;
        }
        newHist.push({
          date,
          title: `${skill.name} updated to Level ${skill.level}`,
          detail: evidence ? `Evidence submitted – ${evidence}` : "Recorded as self-declared",
        });
        if (evidence) {
          newSubs.push({
            id: `sub-${stamp}-${i}`,
            employeeId: activeEmployee.id,
            employee: activeEmployee.name,
            role: activeEmployee.role,
            managerId: activeEmployee.managerId,
            skill: skill.name,
            category: skill.category,
            level: skill.level,
            evidence,
            submitted: date,
            status: "pending",
            skillId: skill.id,
          });
        }
      });
      const gained = added * 30 + updated * 15 + newSubs.length * 40;
      setSkillsByEmployee((prev) => ({ ...prev, [activeEmployeeId]: next }));
      setSubmissions((prev) => [...newSubs, ...prev]);
      setHistoryByEmp((prev) => ({
        ...prev,
        [activeEmployeeId]: [...newHist, ...(prev[activeEmployeeId] ?? [])],
      }));
      setXp((v) => v + gained);
      setLastUpdated(date);
      if (newSubs.length > 0) {
        pushNotification({
          audience: "manager",
          category: "validation",
          title: `${activeEmployee.name} submitted ${newSubs.length} skill validation request${newSubs.length === 1 ? "" : "s"}`,
          detail: newSubs.map((x) => `${x.skill} (L${x.level})`).join(", "),
          tone: "warning",
          linkTo: "/manager",
        });
        pushNotification({
          audience: "hr",
          category: "validation",
          title: `${newSubs.length} new evidence submission${newSubs.length === 1 ? "" : "s"} from ${activeEmployee.name}`,
          detail: newSubs.map((x) => x.skill).join(", "),
          tone: "info",
          linkTo: "/hr/validations",
        });
      }
      return { added, updated, awaiting: newSubs.length, xp: gained };
    },
    [skills, activeEmployee, activeEmployeeId, pushNotification],
  );

  const decide = useCallback(
    (id: string, status: "approved" | "returned", feedback?: string) => {
      const sub = submissions.find((x) => x.id === id);
      setSubmissions((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status, ...(feedback ? { feedback } : {}) } : x)),
      );
      if (sub) {
        const targetEmpId = sub.employeeId ?? activeEmployeeId;
        setSkillsByEmployee((prev) => {
          const empSkills = prev[targetEmpId] ?? [];
          const updated = empSkills.map((k) =>
            k.id === sub.skillId || k.name.toLowerCase() === sub.skill.toLowerCase()
              ? {
                  ...k,
                  level: status === "approved" ? Math.max(k.level, sub.level) : k.level,
                  validatedLevel: status === "approved" ? Math.max(k.level, sub.level) : null,
                  validation:
                    status === "approved"
                      ? ("Manager verified" as const)
                      : ("Self-declared" as const),
                  updated: today(),
                }
              : k,
          );
          return { ...prev, [targetEmpId]: updated };
        });

        if (status === "approved") {
          setHistoryByEmp((prev) => ({
            ...prev,
            [targetEmpId]: [
              {
                date: today(),
                title: `${sub.skill} verified at Level ${sub.level}`,
                detail: "Verified by Manager · +120 SVT tokens awarded · Role Fit recalculated",
              },
              ...(prev[targetEmpId] ?? []),
            ],
          }));
          if (targetEmpId === activeEmployeeId) {
            setXp((v) => v + 80);
            creditTokens(
              120,
              `${sub.skill} Verified (Level ${sub.level})`,
              "Manager validation reward",
              "Verified Skill",
            );
          }
          if (notificationPrefs.validationUpdates) {
            pushNotification({
              audience: "employee",
              category: "validation",
              title: `${sub.skill} verified at Level ${sub.level} (${sub.employee})`,
              detail:
                "+80 XP & +120 SVT earned. Internal Marketplace Role Fit scores have been recalculated.",
              tone: "success",
              linkTo: "/employee/passport",
            });
          }
        } else if (notificationPrefs.validationUpdates) {
          pushNotification({
            audience: "employee",
            category: "validation",
            title: `${sub.skill} returned for additional evidence`,
            detail: feedback || "Please attach project outcomes or assessment proof and resubmit.",
            tone: "warning",
            linkTo: "/employee/update",
          });
        }
      }
    },
    [
      submissions,
      activeEmployeeId,
      creditTokens,
      pushNotification,
      notificationPrefs.validationUpdates,
    ],
  );

  const complete = useCallback(
    (id: string, gained: number, tokenReward = 50) => {
      if (completed.includes(id)) return;
      setCompleted((prev) => [...prev, id]);
      setXp((v) => v + gained);
      creditTokens(
        tokenReward,
        "Learning Activity Completed",
        `Earned from Nexora Growth Hub activity (+${gained} XP)`,
        "Quest Milestone",
      );
    },
    [completed, creditTokens],
  );

  /* ---------------- Internal Talent Marketplace ---------------- */

  const toggleSaveVacancy = useCallback((vacancyId: string) => {
    setSavedVacancies((prev) =>
      prev.includes(vacancyId) ? prev.filter((id) => id !== vacancyId) : [...prev, vacancyId],
    );
  }, []);

  const applyToVacancy = useCallback(
    (vacancyId: string, coverNote: string): { ok: boolean; reason?: string } => {
      const vac = vacancies.find((v) => v.id === vacancyId);
      if (!vac) return { ok: false, reason: "Vacancy not found." };
      if (
        applications.some(
          (a) => a.vacancyId === vacancyId && a.employeeName === activeEmployee.name,
        )
      ) {
        return { ok: false, reason: "You have already applied for this opening." };
      }
      const match = computeJobMatch(toMinimalSkills(skills), vac);
      const app: InternalApplication = {
        id: `app-${Date.now()}`,
        vacancyId: vac.id,
        vacancyTitle: vac.title,
        department: vac.department,
        employeeId: activeEmployee.id,
        employeeName: activeEmployee.name,
        employeeRole: activeEmployee.role,
        matchScore: match.score,
        matchCategory: match.category,
        appliedDate: today(),
        status: "Applied",
        coverNote: coverNote.trim() || "Applying with my verified Digital Skills Passport.",
      };
      setApplications((prev) => [app, ...prev]);
      pushNotification({
        audience: "recruiter",
        category: "vacancy",
        title: `New internal application: ${activeEmployee.name} → ${vac.title}`,
        detail: `${match.score}% Role Fit (${match.category}) · Review candidate breakdown.`,
        tone: "success",
        linkTo: "/recruiter",
      });
      return { ok: true };
    },
    [vacancies, applications, skills, activeEmployee, pushNotification],
  );

  const publishVacancy = useCallback(
    (draft: NewVacancyDraft): { vacancy: InternalVacancy; notifiedCount: number } => {
      const vacancy: InternalVacancy = {
        ...draft,
        id: `vac-${Date.now()}`,
        postedDate: today(),
        status: "Open",
      };
      setVacancies((prev) => [vacancy, ...prev]);

      let notifiedCount = 0;
      TEAM_COHORT.forEach((member) => {
        const liveMemberSkills = skillsByEmployee[member.id];
        const minSkills = liveMemberSkills ? toMinimalSkills(liveMemberSkills) : member.skills;
        const m = computeJobMatch(minSkills, vacancy, member.competencies);
        if (m.category === "Ready Now" || m.category === "Near Ready") {
          notifiedCount += 1;
        }
      });

      const empMatch = computeJobMatch(toMinimalSkills(skills), vacancy);
      if (
        (empMatch.category === "Ready Now" || empMatch.category === "Near Ready") &&
        notificationPrefs.vacancyAlerts
      ) {
        const gapNames = [...empMatch.proficiencyGaps, ...empMatch.missingSkills]
          .slice(0, 2)
          .map((g) => g.name)
          .join(", ");
        pushNotification({
          audience: "employee",
          category: "vacancy",
          title: `New ${empMatch.category} opening: ${vacancy.title} (${empMatch.score}% Role Fit)`,
          detail: `${vacancy.department} · ${gapNames ? `Key gaps: ${gapNames}` : "Strong skill alignment — ready to apply!"}`,
          tone: empMatch.category === "Ready Now" ? "success" : "info",
          linkTo: "/employee/marketplace",
          dedupeKey: vacancy.id,
        });
      }

      pushNotification({
        audience: "hr",
        category: "vacancy",
        title: `Internal vacancy published: ${vacancy.title}`,
        detail: `${notifiedCount} matching Nexora employee${notifiedCount === 1 ? "" : "s"} automatically alerted.`,
        tone: "success",
        linkTo: "/hr",
      });

      return { vacancy, notifiedCount };
    },
    [skills, skillsByEmployee, notificationPrefs.vacancyAlerts, pushNotification],
  );

  const updateApplicationStatus = useCallback(
    (appId: string, status: InternalApplication["status"]) => {
      const target = applications.find((a) => a.id === appId);
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
      if (target) {
        pushNotification({
          audience: "employee",
          category: "vacancy",
          title: `Application update (${target.employeeName}): ${target.vacancyTitle}`,
          detail: `Internal application moved to "${status}".`,
          tone: status === "Offer" ? "success" : "info",
          linkTo: "/employee/marketplace",
        });
      }
    },
    [applications, pushNotification],
  );

  /* ---------------- Career Quests & L&D ---------------- */

  const startQuestForRole = useCallback(
    (
      targetRoleName: string,
      requiredSkills: { name: string; target: number }[],
      vacancyId?: string,
    ): CareerQuest => {
      const existing = quests.find(
        (q) =>
          q.targetRole.toLowerCase() === targetRoleName.toLowerCase() &&
          q.employeeName === activeEmployee.name,
      );
      if (existing) {
        if (existing.status === "recommended") {
          setQuests((prev) =>
            prev.map((q) => (q.id === existing.id ? { ...q, status: "pending_approval" } : q)),
          );
        }
        return existing;
      }
      const generated = buildGeneratedQuest(
        activeEmployee.name,
        skills,
        targetRoleName,
        requiredSkills,
        vacancyId,
        activeEmployee.id,
        activeEmployee.manager,
      );
      setQuests((prev) => [generated, ...prev]);
      setTargetRole(targetRoleName);
      pushNotification({
        audience: "ld",
        category: "quest",
        title: `Career Quest approval needed: ${activeEmployee.name}`,
        detail: `${generated.title} (${generated.skillGaps.length} skill gaps mapped to Nexora Academy).`,
        tone: "warning",
        linkTo: "/ld/quests",
      });
      pushNotification({
        audience: "manager",
        category: "quest",
        title: `Development plan submitted: ${activeEmployee.name}`,
        detail: `Enrolled in ${generated.title} — awaiting manager/L&D sign-off.`,
        tone: "info",
        linkTo: "/manager",
      });
      return generated;
    },
    [quests, skills, activeEmployee, setTargetRole, pushNotification],
  );

  const enrolQuest = useCallback(
    (questId: string) => {
      const q = quests.find((x) => x.id === questId);
      setQuests((prev) =>
        prev.map((x) => (x.id === questId ? { ...x, status: "pending_approval" } : x)),
      );
      if (q) {
        pushNotification({
          audience: "ld",
          category: "quest",
          title: `${activeEmployee.name} enrolled in ${q.title}`,
          detail: "Review Nexora Academy learning pathway and approve development plan.",
          tone: "warning",
          linkTo: "/ld/quests",
        });
      }
    },
    [quests, activeEmployee.name, pushNotification],
  );

  const approveQuestPlan = useCallback(
    (questId: string, mentor?: string) => {
      const q = quests.find((x) => x.id === questId);
      setQuests((prev) =>
        prev.map((x) =>
          x.id === questId
            ? { ...x, status: "active", ldApproved: true, ...(mentor ? { mentor } : {}) }
            : x,
        ),
      );
      if (q && notificationPrefs.questMilestones) {
        pushNotification({
          audience: "employee",
          category: "quest",
          title: `Development plan approved: ${q.title}`,
          detail: `Mentor ${mentor ?? q.mentor} assigned. Complete milestones to earn XP & SVT tokens.`,
          tone: "success",
          linkTo: "/employee/learning",
        });
      }
    },
    [quests, pushNotification, notificationPrefs.questMilestones],
  );

  const completeQuestMilestone = useCallback(
    (questId: string, milestoneId: string, evidenceText?: string) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest) return;
      const ms = quest.milestones.find((m) => m.id === milestoneId);
      if (!ms || ms.completed) return;

      const updatedMilestones = quest.milestones.map((m) =>
        m.id === milestoneId
          ? { ...m, completed: true, ...(evidenceText ? { evidenceSubmitted: evidenceText } : {}) }
          : m,
      );
      const allDone = updatedMilestones.every((m) => m.completed);

      setQuests((prev) =>
        prev.map((q) =>
          q.id === questId
            ? {
                ...q,
                milestones: updatedMilestones,
                status: allDone ? "awaiting_assessment" : "active",
              }
            : q,
        ),
      );

      setXp((v) => v + ms.xp);
      creditTokens(ms.tokens, `Milestone: ${ms.title}`, quest.title, "Quest Milestone");

      if (allDone) {
        pushNotification({
          audience: "ld",
          category: "quest",
          title: `Assessment ready for validation: ${quest.employeeName}`,
          detail: `${quest.title} milestones complete with project evidence submitted.`,
          tone: "warning",
          linkTo: "/ld/quests",
        });
        pushNotification({
          audience: "employee",
          category: "quest",
          title: `All milestones completed for ${quest.title}`,
          detail: "Submitted for L&D practical assessment & verified Passport upgrade.",
          tone: "info",
          linkTo: "/employee/learning",
        });
      }
    },
    [quests, creditTokens, pushNotification],
  );

  const validateQuestAssessment = useCallback(
    (questId: string, score: number, approved: boolean) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest) return;

      if (!approved) {
        setQuests((prev) =>
          prev.map((q) =>
            q.id === questId ? { ...q, status: "active", assessmentScore: score } : q,
          ),
        );
        pushNotification({
          audience: "employee",
          category: "quest",
          title: `Assessment feedback on ${quest.title}`,
          detail: `Scored ${score}%. Review mentor notes and resubmit practical evidence.`,
          tone: "warning",
          linkTo: "/employee/learning",
        });
        return;
      }

      const date = today();
      const targetEmpId = quest.employeeId ?? activeEmployeeId;
      setQuests((prev) =>
        prev.map((q) =>
          q.id === questId ? { ...q, status: "completed", assessmentScore: score } : q,
        ),
      );

      setSkillsByEmployee((prev) => {
        const next = [...(prev[targetEmpId] ?? [])];
        quest.skillGaps.forEach((gap, idx) => {
          const existingIdx = next.findIndex(
            (k) => k.name.toLowerCase() === gap.skill.toLowerCase(),
          );
          const taxDef = NEXORA_SKILL_TAXONOMY.find(
            (t) => t.skillName.toLowerCase() === gap.skill.toLowerCase(),
          );
          if (existingIdx >= 0) {
            const cur = next[existingIdx]!;
            next[existingIdx] = {
              ...cur,
              level: Math.max(cur.level, gap.target),
              validatedLevel: Math.max(cur.level, gap.target),
              validation: "Independently assessed",
              evidence: `${quest.title} assessment (${score}%)`,
              updated: date,
            };
          } else {
            next.push({
              id: `qsk-${Date.now()}-${idx}`,
              ...(taxDef ? { skillId: taxDef.skillId } : {}),
              name: gap.skill,
              category: mapSkillCategory(taxDef),
              level: gap.target,
              validatedLevel: gap.target,
              validation: "Independently assessed",
              months: 6,
              acquired: "Formal training",
              applied: quest.title,
              project: `Capstone completed for ${quest.targetRole}`,
              evidence: `${quest.title} assessment (${score}%)`,
              interest: true,
              updated: date,
            });
          }
        });
        return { ...prev, [targetEmpId]: next };
      });

      if (targetEmpId === activeEmployeeId) {
        setXp((v) => v + quest.xpReward);
        creditTokens(
          quest.tokenReward,
          `Quest Validated: ${quest.title}`,
          `Assessed at ${score}% · Skills Passport upgraded`,
          "Verified Skill",
        );
      }
      setLastUpdated(date);
      setHistoryByEmp((prev) => ({
        ...prev,
        [targetEmpId]: [
          {
            date,
            title: `${quest.title} independently assessed (${score}%)`,
            detail: `Upgraded ${quest.skillGaps.map((g) => `${g.skill} → L${g.target}`).join(", ")} · +${quest.tokenReward} SVT`,
          },
          ...(prev[targetEmpId] ?? []),
        ],
      }));
      // Record live Transition Outcome so Opportunity Radar & Workforce Supply recalculate immediately
      const newOutcomes: TransitionOutcomeRecord[] = quest.skillGaps.map((gap, idx) => ({
        id: `out-live-${Date.now()}-${idx}`,
        employeeId: targetEmpId,
        employeeName: quest.employeeName,
        sourceSkill: quest.title.includes("→")
          ? quest.title
              .split("→")[0]
              ?.replace(/^Skill Transition Quest:\s*/i, "")
              .trim() || "Adjacent Foundation"
          : "Existing Core Skill",
        targetSkill: gap.skill,
        completedDate: date,
        assessmentScore: score,
        weeksTaken: Math.max(4, Math.round(quest.milestones.length * 1.1)),
        validatedLevel: gap.target,
        source: "Live Quest Validation",
      }));
      setTransitionOutcomes((prev) => [...newOutcomes, ...prev]);

      // Mark any linked HR transition invitation as completed
      setTransitionInvitations((prev) =>
        prev.map((inv) =>
          inv.employeeId === targetEmpId &&
          quest.skillGaps.some((g) => g.skill.toLowerCase() === inv.targetSkill.toLowerCase())
            ? { ...inv, status: "completed" }
            : inv,
        ),
      );

      pushNotification({
        audience: "employee",
        category: "quest",
        title: `Quest Completed & Passport Upgraded! (+${quest.tokenReward} SVT)`,
        detail: `${quest.title} validated at ${score}%. Your Internal Marketplace Role Fit & Transition Readiness are updated!`,
        tone: "success",
        linkTo: "/employee/marketplace",
      });
      pushNotification({
        audience: "hr",
        category: "quest",
        title: `Internal talent supply upgraded: ${quest.employeeName}`,
        detail: `Validated ${quest.skillGaps.map((g) => `${g.skill} L${g.target}`).join(", ")} via ${quest.title}. Opportunity Radar recalculated.`,
        tone: "success",
        linkTo: "/hr/transitions",
      });
    },
    [quests, activeEmployeeId, creditTokens, pushNotification],
  );

  const addCourse = useCallback(
    (course: Omit<CourseItem, "id" | "enrolments" | "completionRate" | "effectiveness">) => {
      setCourses((prev) => [
        {
          ...course,
          id: `C0${prev.length + 1}`,
          enrolments: 1,
          completionRate: 100,
          effectiveness: 90,
        },
        ...prev,
      ]);
    },
    [],
  );

  /* ---------------- SkillVerse Token Redemption ---------------- */

  const redeemReward = useCallback(
    (rewardId: string, scheduledDate?: string): { ok: boolean; message: string } => {
      const reward = TOKEN_REWARDS.find((r) => r.id === rewardId);
      if (!reward) return { ok: false, message: "Reward not found." };
      if (tokens < reward.cost) {
        return {
          ok: false,
          message: `You need ${reward.cost - tokens} more SVT tokens for this reward.`,
        };
      }
      const isLeave = reward.category === "Time Off & Leave";
      setTokens((v) => v - reward.cost);
      setTokenLedger((prev) => [
        {
          id: `tx-${Date.now()}`,
          date: today(),
          title: reward.title,
          detail: scheduledDate ? `Scheduled for ${scheduledDate}` : reward.policyNote,
          amount: -reward.cost,
          category: isLeave ? "Leave Redeemed" : "Perk Redeemed",
          status: isLeave ? "Scheduled" : "Completed",
        },
        ...prev,
      ]);
      if (isLeave) {
        pushNotification({
          audience: "manager",
          category: "tokens",
          title: `${activeEmployee.name} redeemed ${reward.title}`,
          detail: scheduledDate
            ? `Requested date: ${scheduledDate} (${reward.cost} SVT spent).`
            : `${reward.cost} SVT tokens redeemed for paid time off.`,
          tone: "info",
          linkTo: "/manager",
        });
      }
      return {
        ok: true,
        message: isLeave
          ? `${reward.title} confirmed${scheduledDate ? ` for ${scheduledDate}` : ""}!`
          : `${reward.title} redeemed successfully!`,
      };
    },
    [tokens, activeEmployee.name, pushNotification],
  );

  /* ---------------- Notifications & Nudges ---------------- */

  const updateNotificationPrefs = useCallback((patch: Partial<NotificationPrefs>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback((audience: AppNotification["audience"]) => {
    setNotifications((prev) =>
      prev.map((n) => (n.audience === audience ? { ...n, read: true } : n)),
    );
  }, []);

  const sendNudge = useCallback(
    (draft: NudgeDraft) => {
      pushNotification({
        audience: "employee",
        category: "nudge",
        title: `Upskilling Nudge (${draft.fromRole}) → ${draft.recipientName}: Build ${draft.skillName}`,
        detail: `${draft.message}${draft.tokenBonus > 0 ? ` · Earn +${draft.tokenBonus} bonus SVT on verification.` : ""}`,
        tone: "info",
        linkTo: "/employee/tree",
      });
    },
    [pushNotification],
  );

  /* ---------------- Competency Framework Mapping ---------------- */

  const addSkillToCompetency = useCallback((competency: string, skillName: string) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    setCompetencyMap((prev) =>
      prev.map((row) =>
        row.competency === competency &&
        !row.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())
          ? { ...row, skills: [...row.skills, trimmed] }
          : row,
      ),
    );
  }, []);

  const addCompetencyRow = useCallback((row: CompetencyMappingRow) => {
    setCompetencyMap((prev) => [row, ...prev]);
  }, []);

  /* ---------------- Skill Adjacency & Workforce Transition Intelligence ---------------- */

  const addAdjacency = useCallback((rel: Omit<SkillAdjacencyRelation, "id">) => {
    const created: SkillAdjacencyRelation = {
      ...rel,
      id: `adj-custom-${Date.now()}`,
    };
    setAdjacencyList((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateAdjacency = useCallback((id: string, patch: Partial<SkillAdjacencyRelation>) => {
    setAdjacencyList((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const deleteAdjacency = useCallback((id: string) => {
    setAdjacencyList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const sendTransitionInvitation = useCallback(
    (params: {
      assessments: TransitionFeasibilityAssessment[];
      note: string;
      sentBy: "HR Admin" | "Manager";
      includeQuestRecommendation?: boolean;
    }): { sentCount: number; skippedDuplicates: number } => {
      const date = today();
      let sentCount = 0;
      let skippedDuplicates = 0;
      const newInvites: TransitionInvitation[] = [];

      params.assessments.forEach((a, idx) => {
        // Prevent duplicate spam notifications / invitations for same employee + targetSkill
        const exists = transitionInvitations.some(
          (inv) =>
            inv.employeeId === a.employeeId &&
            inv.targetSkill.toLowerCase() === a.targetSkill.toLowerCase() &&
            inv.status !== "declined",
        );
        if (exists) {
          skippedDuplicates += 1;
          return;
        }
        sentCount += 1;
        const firstCert = a.certifications[0];
        const inv: TransitionInvitation = {
          id: `inv-${Date.now()}-${idx}`,
          employeeId: a.employeeId,
          employeeName: a.employeeName,
          sourceSkill: a.sourceSkill,
          targetSkill: a.targetSkill,
          sentBy: params.sentBy,
          sentDate: date,
          message:
            params.note.trim() ||
            `Based on your verified ${a.sourceSkill} (L${a.sourceLevel}) foundation, you are invited to explore ${a.targetSkill} (~${a.estimatedWeeks} wks customised pathway). Participation is completely voluntary.`,
          ...(firstCert ? { suggestedCertification: firstCert } : {}),
          status: "sent",
        };
        newInvites.push(inv);

        pushNotification({
          audience: "employee",
          category: "nudge",
          title: `Skill Transition Invitation (${a.employeeName}): Explore ${a.targetSkill}`,
          detail: `From ${a.sourceSkill} (L${a.sourceLevel}) · ~${a.estimatedWeeks} wks customised effort${params.includeQuestRecommendation ? " · Tailored Career Quest ready if you opt in" : ""}. Voluntary — express interest or decline.`,
          tone: "info",
          linkTo: "/employee/transitions",
          dedupeKey: `trans-inv-${a.employeeId}-${a.targetSkill.toLowerCase()}`,
        });
      });

      if (newInvites.length > 0) {
        setTransitionInvitations((prev) => [...newInvites, ...prev]);
      }
      return { sentCount, skippedDuplicates };
    },
    [transitionInvitations, pushNotification],
  );

  const respondToTransition = useCallback(
    (employeeId: string, targetSkill: string, response: "interested" | "declined") => {
      const key = `${employeeId}::${targetSkill.toLowerCase()}`;
      setEmployeeInterests((prev) => ({ ...prev, [key]: response }));
      setTransitionInvitations((prev) =>
        prev.map((inv) =>
          inv.employeeId === employeeId &&
          inv.targetSkill.toLowerCase() === targetSkill.toLowerCase()
            ? {
                ...inv,
                status:
                  inv.status === "quest_started" || inv.status === "completed"
                    ? inv.status
                    : response,
              }
            : inv,
        ),
      );

      const empName = EMP_BY_ID.get(employeeId)?.fullName ?? employeeId;
      pushNotification({
        audience: "hr",
        category: "nudge",
        title:
          response === "interested"
            ? `${empName} expressed interest in ${targetSkill}`
            : `${empName} declined ${targetSkill} transition invitation`,
        detail:
          response === "interested"
            ? "Employee opted in voluntarily — ready for customised Transition Career Quest approval."
            : "Consent preference recorded. No further nudges will be sent for this skill.",
        tone: response === "interested" ? "success" : "info",
        linkTo: "/hr/transitions",
      });
    },
    [pushNotification],
  );

  const startTransitionQuest = useCallback(
    (
      assessment: TransitionFeasibilityAssessment,
      relation: SkillAdjacencyRelation,
      mentor?: string,
    ): CareerQuest => {
      const existing = quests.find(
        (q) =>
          (q.employeeId === assessment.employeeId || q.employeeName === assessment.employeeName) &&
          q.skillGaps.some((g) => g.skill.toLowerCase() === assessment.targetSkill.toLowerCase()) &&
          q.status !== "completed",
      );
      if (existing) return existing;

      const empDetail = getEmployeeDetail(assessment.employeeId);
      const created = buildSkillTransitionQuest({
        assessment,
        relation,
        mentor: mentor || empDetail.manager || "L&D Transition Coach",
      });

      setQuests((prev) => [created, ...prev]);
      const interestKey = `${assessment.employeeId}::${assessment.targetSkill.toLowerCase()}`;
      setEmployeeInterests((prev) => ({ ...prev, [interestKey]: "interested" }));

      setTransitionInvitations((prev) => {
        const hasExisting = prev.some(
          (inv) =>
            inv.employeeId === assessment.employeeId &&
            inv.targetSkill.toLowerCase() === assessment.targetSkill.toLowerCase(),
        );
        if (hasExisting) {
          return prev.map((inv) =>
            inv.employeeId === assessment.employeeId &&
            inv.targetSkill.toLowerCase() === assessment.targetSkill.toLowerCase()
              ? { ...inv, status: "quest_started" }
              : inv,
          );
        }
        const firstCert = assessment.certifications[0];
        return [
          {
            id: `inv-q-${Date.now()}`,
            employeeId: assessment.employeeId,
            employeeName: assessment.employeeName,
            sourceSkill: assessment.sourceSkill,
            targetSkill: assessment.targetSkill,
            sentBy: "HR Admin",
            sentDate: today(),
            message: `Requested tailored ${assessment.sourceSkill} → ${assessment.targetSkill} Transition Career Quest.`,
            ...(firstCert ? { suggestedCertification: firstCert } : {}),
            status: "quest_started",
          },
          ...prev,
        ];
      });

      pushNotification({
        audience: "ld",
        category: "quest",
        title: `Transition Career Quest approval: ${assessment.employeeName}`,
        detail: `${created.title} (${assessment.estimatedHours} hrs · ${assessment.effortReductionPct}% accelerated from L${assessment.sourceLevel} ${assessment.sourceSkill}).`,
        tone: "warning",
        linkTo: "/ld/quests",
      });
      pushNotification({
        audience: "hr",
        category: "quest",
        title: `Skill Transition Quest started: ${assessment.employeeName} → ${assessment.targetSkill}`,
        detail: `Customised ${created.milestones.length}-stage pathway queued for L&D approval.`,
        tone: "success",
        linkTo: "/hr/transitions",
      });

      return created;
    },
    [quests, pushNotification],
  );

  const addIndustrySource = useCallback((source: Omit<IndustrySource, "id">) => {
    setIndustrySources((prev) => [{ ...source, id: `src-manual-${Date.now()}` }, ...prev]);
  }, []);

  const addPeerOrganisation = useCallback((peer: Omit<PeerOrgProfile, "id">) => {
    setPeerOrganisations((prev) => [{ ...peer, id: `peer-manual-${Date.now()}` }, ...prev]);
  }, []);

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setActiveEmployeeIdState(DEFAULT_EMPLOYEE_ID);
    setSkillsByEmployee(buildSkillsByEmployeeMap());
    setXp(2480);
    setLastUpdated("01 Dec 2026");
    const roleMap: Record<string, string> = {};
    const histMap: Record<string, HistoryEntry[]> = {};
    NEXORA_EMPLOYEES.forEach((e) => {
      roleMap[e.employeeId] = getEmployeeDetail(e.employeeId).targetRole;
      histMap[e.employeeId] = getEmployeeHistory(e.employeeId);
    });
    setTargetRoleByEmp(roleMap);
    setHistoryByEmp(histMap);
    setSubmissions(SEED_SUBMISSIONS);
    setCompleted([]);
    setLeaderboardOptIn(true);
    setVacancies(INITIAL_VACANCIES);
    setSavedVacancies(["vac-r10", "vac-r18"]);
    setApplications(SEED_APPLICATIONS);
    setQuests(INITIAL_QUESTS);
    setCourses(INITIAL_COURSES);
    setTokens(620);
    setTokenLedger(INITIAL_TOKEN_LEDGER);
    setNotifications(SEED_NOTIFICATIONS);
    setNotificationPrefs(DEFAULT_PREFS);
    setCompetencyMap(COMPETENCY_MAP.map((r) => ({ ...r, skills: [...r.skills] })));
    setAdjacencyList(INITIAL_ADJACENCY_MASTER);
    setTransitionInvitations(INITIAL_TRANSITION_INVITATIONS);
    setEmployeeInterests({ ...INITIAL_EMPLOYEE_INTERESTS });
    setTransitionOutcomes(INITIAL_TRANSITION_OUTCOMES);
    setIndustrySources(INITIAL_INDUSTRY_SOURCES);
    setPeerOrganisations(INITIAL_PEER_PROFILES);
  }, []);

  const value = useMemo<Store>(
    () => ({
      activeEmployeeId,
      activeEmployee,
      setActiveEmployeeId,
      skillsByEmployee,
      skills,
      xp,
      streak: 12,
      lastUpdated,
      targetRole,
      setTargetRole,
      history,
      submissions,
      completed,
      leaderboardOptIn,
      setLeaderboardOptIn,
      saveSkills,
      decide,
      complete,
      vacancies,
      savedVacancies,
      applications,
      toggleSaveVacancy,
      applyToVacancy,
      publishVacancy,
      updateApplicationStatus,
      quests,
      courses,
      startQuestForRole,
      enrolQuest,
      approveQuestPlan,
      completeQuestMilestone,
      validateQuestAssessment,
      addCourse,
      tokens,
      tokenLedger,
      redeemReward,
      notifications,
      notificationPrefs,
      updateNotificationPrefs,
      markNotificationRead,
      markAllRead,
      sendNudge,
      competencyMap,
      addSkillToCompetency,
      addCompetencyRow,
      adjacencyList,
      addAdjacency,
      updateAdjacency,
      deleteAdjacency,
      transitionInvitations,
      sendTransitionInvitation,
      employeeInterests,
      respondToTransition,
      transitionOutcomes,
      startTransitionQuest,
      industrySources,
      addIndustrySource,
      peerOrganisations,
      addPeerOrganisation,
      resetDemo,
    }),
    [
      activeEmployeeId,
      activeEmployee,
      setActiveEmployeeId,
      skillsByEmployee,
      skills,
      xp,
      lastUpdated,
      targetRole,
      setTargetRole,
      history,
      submissions,
      completed,
      leaderboardOptIn,
      saveSkills,
      decide,
      complete,
      vacancies,
      savedVacancies,
      applications,
      toggleSaveVacancy,
      applyToVacancy,
      publishVacancy,
      updateApplicationStatus,
      quests,
      courses,
      startQuestForRole,
      enrolQuest,
      approveQuestPlan,
      completeQuestMilestone,
      validateQuestAssessment,
      addCourse,
      tokens,
      tokenLedger,
      redeemReward,
      notifications,
      notificationPrefs,
      updateNotificationPrefs,
      markNotificationRead,
      markAllRead,
      sendNudge,
      competencyMap,
      addSkillToCompetency,
      addCompetencyRow,
      adjacencyList,
      addAdjacency,
      updateAdjacency,
      deleteAdjacency,
      transitionInvitations,
      sendTransitionInvitation,
      employeeInterests,
      respondToTransition,
      transitionOutcomes,
      startTransitionQuest,
      industrySources,
      addIndustrySource,
      peerOrganisations,
      addPeerOrganisation,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
