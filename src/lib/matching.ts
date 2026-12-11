import {
  NEXORA_LEARNING_CATALOG,
  NEXORA_SKILL_TAXONOMY,
  NEXORA_TRANSFERABLE_SKILLS,
  ROLE_PROFILES,
  TREE_NODES,
  type CareerQuest,
  type InternalVacancy,
  type QuestMilestone,
  type Skill,
  type TreeNode,
} from "./skillverse-data";

export type MatchCategory = "Ready Now" | "Near Ready" | "Development Opportunity";

export interface SkillGapItem {
  name: string;
  current: number;
  target: number;
  required: boolean;
  verified: boolean;
}

export interface JobMatchResult {
  vacancyId: string;
  score: number;
  category: MatchCategory;
  breakdown: {
    skillAlignment: number;
    proficiencyAlignment: number;
    competencyAlignment: number;
    transferableBonus: number;
  };
  matchingSkills: SkillGapItem[];
  missingSkills: SkillGapItem[];
  proficiencyGaps: SkillGapItem[];
  transferableSkills: string[];
  recommendedActions: string[];
  explanation: string;
}

export interface MinimalSkill {
  name: string;
  level: number;
  verified: boolean;
}

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

export function toMinimalSkills(skills: Skill[]): MinimalSkill[] {
  return skills.map((k) => ({
    name: k.name,
    level: k.level,
    verified: k.validation === "Manager verified" || k.validation === "Independently assessed",
  }));
}

/**
 * Transparent, explainable Nexora Role Fit matching algorithm.
 * Uses Nexora's exact weighted Role Fit formula:
 *   Role Fit % = Σ(weight × min(effective, required) / required) ÷ Σ(weight)
 * where Core skills carry weight 2 and Preferred skills carry weight 1.
 * Readiness bands: ≥80% Ready Now, 60–79% Near Ready, <60% Development Opportunity.
 * Never auto-rejects candidates; supports human decision-making.
 */
export function computeJobMatch(
  employeeSkills: MinimalSkill[],
  vacancy: InternalVacancy,
  employeeCompetencies: string[] = [
    "Core Engineering",
    "Cloud & Data",
    "Delivery & Domain",
    "Collaboration",
  ],
): JobMatchResult {
  const skillMap = new Map<string, MinimalSkill>();
  employeeSkills.forEach((s) => skillMap.set(normalize(s.name), s));

  const matchingSkills: SkillGapItem[] = [];
  const missingSkills: SkillGapItem[] = [];
  const proficiencyGaps: SkillGapItem[] = [];

  let totalWeight = 0;
  let earnedWeightedPoints = 0;
  let earnedSkillOverlap = 0;

  vacancy.skills.forEach((req) => {
    const weight = req.weight ?? (req.required ? 2 : 1);
    totalWeight += weight;
    const held = skillMap.get(normalize(req.name));
    const current = held?.level ?? 0;
    const verified = held?.verified ?? false;

    const item: SkillGapItem = {
      name: req.name,
      current,
      target: req.target,
      required: req.required,
      verified,
    };

    const ratio = req.target > 0 ? Math.min(1, current / req.target) : 1;
    earnedWeightedPoints += weight * ratio;

    if (current >= req.target) {
      matchingSkills.push(item);
      earnedSkillOverlap += weight;
    } else if (current > 0) {
      proficiencyGaps.push(item);
      earnedSkillOverlap += weight * 0.65;
    } else {
      missingSkills.push(item);
    }
  });

  // Exact Nexora Role Fit %
  const score = totalWeight > 0 ? Math.round((earnedWeightedPoints / totalWeight) * 100) : 0;

  const skillAlignment = totalWeight > 0 ? Math.round((earnedSkillOverlap / totalWeight) * 100) : 0;
  const proficiencyAlignment = score;

  const compSet = new Set(employeeCompetencies.map(normalize));
  const matchedComps = vacancy.requiredCompetencies.filter((c) => compSet.has(normalize(c)));
  const competencyAlignment =
    vacancy.requiredCompetencies.length > 0
      ? Math.round((matchedComps.length / vacancy.requiredCompetencies.length) * 100)
      : 75;

  // Transferable skills: check real Nexora adjacency graph from employee's held skills into missing/gap skills
  const gapSkillNames = new Set(
    [...missingSkills, ...proficiencyGaps].map((g) => normalize(g.name)),
  );
  const adjacentMatches: string[] = [];
  NEXORA_TRANSFERABLE_SKILLS.forEach((adj) => {
    if (
      gapSkillNames.has(normalize(adj.toSkill)) &&
      (skillMap.get(normalize(adj.fromSkill))?.level ?? 0) >= 2 &&
      !adjacentMatches.includes(adj.fromSkill)
    ) {
      adjacentMatches.push(adj.fromSkill);
    }
  });

  const reqSet = new Set(vacancy.skills.map((s) => normalize(s.name)));
  const otherStrongSkills = employeeSkills
    .filter(
      (s) => s.level >= 3 && !reqSet.has(normalize(s.name)) && !adjacentMatches.includes(s.name),
    )
    .map((s) => s.name);

  const transferableSkills = [...adjacentMatches, ...otherStrongSkills].slice(0, 4);
  const transferableBonus = Math.min(
    8,
    adjacentMatches.length * 3 + Math.min(2, otherStrongSkills.length),
  );

  // Exact Nexora readiness bands: ≥80 Ready Now, 60–79 Near Ready, <60 Development Opportunity
  const category: MatchCategory =
    score >= 80 ? "Ready Now" : score >= 60 ? "Near Ready" : "Development Opportunity";

  const recommendedActions: string[] = [];
  proficiencyGaps.slice(0, 2).forEach((g) => {
    const course = NEXORA_LEARNING_CATALOG.find(
      (c) => normalize(c.skillName) === normalize(g.name),
    );
    recommendedActions.push(
      `Raise ${g.name} from L${g.current} to L${g.target}${course ? ` via ${course.courseTitle} (${course.durationHours}h)` : ""}`,
    );
  });
  missingSkills.slice(0, 2).forEach((m) => {
    const feeder = NEXORA_TRANSFERABLE_SKILLS.find(
      (a) =>
        normalize(a.toSkill) === normalize(m.name) &&
        (skillMap.get(normalize(a.fromSkill))?.level ?? 0) >= 2,
    );
    recommendedActions.push(
      feeder
        ? `Bridge ${feeder.fromSkill} → ${m.name} (${Math.round(feeder.similarityScore * 100)}% similarity, ~${feeder.typicalUpskillWeeks} wks)`
        : `Start foundational Skill Route for ${m.name} (target L${m.target})`,
    );
  });
  const unverifiedMatches = matchingSkills.filter((m) => !m.verified);
  if (unverifiedMatches.length > 0) {
    recommendedActions.push(
      `Validate ${unverifiedMatches[0]?.name} via project evidence or manager sign-off`,
    );
  }
  if (recommendedActions.length === 0) {
    recommendedActions.push(
      "Your validated Skills Passport meets all role requirements — ready to apply internally",
    );
  }

  const explanation =
    category === "Ready Now"
      ? `Strong ${score}% weighted role fit (${matchingSkills.length}/${vacancy.skills.length} skills at target) with transferable leverage in ${transferableSkills.slice(0, 2).join(" & ") || "core capabilities"}.`
      : category === "Near Ready"
        ? `Solid ${score}% weighted role fit (${skillAlignment}% skill overlap). Closing ${proficiencyGaps.length + missingSkills.length} targeted gap${proficiencyGaps.length + missingSkills.length === 1 ? "" : "s"} lifts you into Ready Now (≥80%).`
        : `${score}% current fit with transferable foundations (${transferableSkills.slice(0, 2).join(", ") || "adjacent engineering skills"}). A guided Career Quest bridges the ${missingSkills.length + proficiencyGaps.length} target skills.`;

  return {
    vacancyId: vacancy.id,
    score,
    category,
    breakdown: {
      skillAlignment,
      proficiencyAlignment,
      competencyAlignment,
      transferableBonus,
    },
    matchingSkills,
    missingSkills,
    proficiencyGaps,
    transferableSkills,
    recommendedActions,
    explanation,
  };
}

/* ---------------- Skill Route Pathfinder (All 35 Nexora Transferable Adjacencies) ---------------- */

export interface SkillRouteStep {
  order: number;
  nodeId: string;
  skillName: string;
  currentLevel: number;
  targetLevel: number;
  status: "completed" | "current" | "next";
  hours: number;
  courses: string[];
  challenge: string;
  tokensOnVerify: number;
  rationale?: string;
  similarityScore?: number;
  typicalWeeks?: number;
}

export interface SkillRoutePlan {
  destination: string;
  steps: SkillRouteStep[];
  totalHours: number;
  totalTokens: number;
  estimatedWeeks: number;
  startingFeeder?: string;
}

function getCoursesForSkillName(skillName: string): { courses: string[]; hours: number } {
  const matches = NEXORA_LEARNING_CATALOG.filter(
    (c) => normalize(c.skillName) === normalize(skillName),
  );
  if (matches.length > 0) {
    return {
      courses: matches.map((c) => `${c.courseTitle} (${c.provider}, ${c.durationHours}h)`),
      hours: matches[0]?.durationHours ?? 24,
    };
  }
  return {
    courses: [`${skillName} Applied Foundations (Nexora Academy)`],
    hours: 20,
  };
}

/**
 * Computes an optimal upskilling route from the employee's current Skills Passport
 * to ANY of the 45 Nexora skills by traversing the 35-edge Transferable_Skills graph
 * (weighted by upskill weeks) and falling back to the Career Skill Tree when needed.
 */
export function findSkillRoute(employeeSkills: Skill[], targetSkillName: string): SkillRoutePlan {
  const empMap = new Map<string, Skill>(employeeSkills.map((s) => [normalize(s.name), s]));
  const taxByName = new Map(NEXORA_SKILL_TAXONOMY.map((s) => [normalize(s.skillName), s]));
  const treeByName = new Map<string, TreeNode>(TREE_NODES.map((n) => [normalize(n.name), n]));
  const treeById = new Map<string, TreeNode>(TREE_NODES.map((n) => [n.id, n]));

  const destTax = taxByName.get(normalize(targetSkillName));
  const destName = destTax?.skillName ?? targetSkillName;
  const destNorm = normalize(destName);

  // Build reverse adjacency map: toSkill -> incoming transferable edges
  const incoming = new Map<string, typeof NEXORA_TRANSFERABLE_SKILLS>();
  NEXORA_TRANSFERABLE_SKILLS.forEach((adj) => {
    const key = normalize(adj.toSkill);
    const list = incoming.get(key) ?? [];
    list.push(adj);
    incoming.set(key, list);
  });

  // Dijkstra backwards from target to find the fastest bridge from a skill the employee ALREADY holds (L2+)
  interface PathState {
    skillNorm: string;
    skillName: string;
    weeks: number;
    edges: (typeof NEXORA_TRANSFERABLE_SKILLS)[number][]; // from -> to in reverse order
  }

  const queue: PathState[] = [{ skillNorm: destNorm, skillName: destName, weeks: 0, edges: [] }];
  const bestWeeks = new Map<string, number>([[destNorm, 0]]);
  let bestHeldPath: PathState | null = null;

  while (queue.length > 0) {
    queue.sort((a, b) => a.weeks - b.weeks);
    const cur = queue.shift()!;

    const held = empMap.get(cur.skillNorm);
    if (held && held.level >= 2 && cur.edges.length > 0) {
      bestHeldPath = cur;
      break;
    }

    if (cur.edges.length >= 4) continue;
    const preds = incoming.get(cur.skillNorm) ?? [];
    for (const edge of preds) {
      const fromNorm = normalize(edge.fromSkill);
      const nextWeeks = cur.weeks + edge.typicalUpskillWeeks;
      if (nextWeeks < (bestWeeks.get(fromNorm) ?? Infinity)) {
        bestWeeks.set(fromNorm, nextWeeks);
        queue.push({
          skillNorm: fromNorm,
          skillName: edge.fromSkill,
          weeks: nextWeeks,
          edges: [edge, ...cur.edges],
        });
      }
    }
  }

  // Case 1: Found a real Transferable_Skills bridge from one of the employee's existing skills!
  if (bestHeldPath && bestHeldPath.edges.length > 0) {
    const chainSkills: {
      name: string;
      edge?: (typeof NEXORA_TRANSFERABLE_SKILLS)[number];
    }[] = [{ name: bestHeldPath.skillName }];
    bestHeldPath.edges.forEach((e) => {
      chainSkills.push({ name: e.toSkill, edge: e });
    });

    let foundCurrent = false;
    const steps: SkillRouteStep[] = chainSkills.map((item, idx) => {
      const held = empMap.get(normalize(item.name));
      const current = held?.level ?? 0;
      const isLast = idx === chainSkills.length - 1;
      const target = isLast
        ? Math.max(3, current + 1 <= 4 ? Math.max(3, current) : 4)
        : Math.max(2, current);
      const isVerified =
        held?.validation === "Manager verified" || held?.validation === "Independently assessed";
      const met = idx === 0 ? current >= 2 : current >= target && isVerified;

      let status: "completed" | "current" | "next" = "next";
      if (met) {
        status = "completed";
      } else if (!foundCurrent) {
        status = "current";
        foundCurrent = true;
      }

      const catalog = getCoursesForSkillName(item.name);
      const hours = met ? 0 : catalog.hours;
      const treeNode = treeByName.get(normalize(item.name));

      return {
        order: idx + 1,
        nodeId: treeNode?.id ?? normalize(item.name),
        skillName: item.name,
        currentLevel: current,
        targetLevel: target,
        status,
        hours,
        courses: catalog.courses,
        challenge:
          treeNode?.challenge ??
          `Apply ${item.name} in a Nexora delivery project and submit validated evidence.`,
        tokensOnVerify: met ? 0 : 120,
        ...(item.edge
          ? {
              rationale: item.edge.rationale,
              similarityScore: item.edge.similarityScore,
              typicalWeeks: item.edge.typicalUpskillWeeks,
            }
          : { rationale: "Your verified starting feeder skill from your Skills Passport" }),
      };
    });

    const totalHours = steps.reduce((acc, s) => acc + s.hours, 0);
    const totalTokens = steps.reduce((acc, s) => acc + s.tokensOnVerify, 0);
    const totalAdjWeeks = bestHeldPath.edges.reduce((s, e) => s + e.typicalUpskillWeeks, 0);

    return {
      destination: destName,
      steps,
      totalHours,
      totalTokens,
      estimatedWeeks: Math.max(2, totalAdjWeeks || Math.ceil(totalHours / 4)),
      startingFeeder: bestHeldPath.skillName,
    };
  }

  // Case 2: Fallback to Career Skill Tree topological prerequisites
  const destNode = treeByName.get(destNorm);
  if (destNode) {
    const visited = new Set<string>();
    const ordered: TreeNode[] = [];
    function visit(node: TreeNode) {
      if (visited.has(node.id)) return;
      visited.add(node.id);
      node.prereqs.forEach((pid) => {
        const parent = treeById.get(pid);
        if (parent) visit(parent);
      });
      ordered.push(node);
    }
    visit(destNode);

    let foundCurrent = false;
    const steps: SkillRouteStep[] = ordered.map((node, idx) => {
      const held = empMap.get(normalize(node.name));
      const current = held?.level ?? 0;
      const isVerified =
        held?.validation === "Manager verified" || held?.validation === "Independently assessed";
      const met = current >= node.target && isVerified;

      let status: "completed" | "current" | "next" = "next";
      if (met) status = "completed";
      else if (!foundCurrent) {
        status = "current";
        foundCurrent = true;
      }

      const hours = met ? 0 : Math.max(12, node.hours);
      return {
        order: idx + 1,
        nodeId: node.id,
        skillName: node.name,
        currentLevel: current,
        targetLevel: node.target,
        status,
        hours,
        courses: node.courses,
        challenge: node.challenge,
        tokensOnVerify: met ? 0 : 120,
      };
    });

    const totalHours = steps.reduce((acc, s) => acc + s.hours, 0);
    const totalTokens = steps.reduce((acc, s) => acc + s.tokensOnVerify, 0);

    return {
      destination: destNode.name,
      steps,
      totalHours,
      totalTokens,
      estimatedWeeks: Math.max(2, Math.ceil(totalHours / 4)),
    };
  }

  // Case 3: Direct skill upskilling route from Learning_Catalog
  const held = empMap.get(destNorm);
  const current = held?.level ?? 0;
  const target = Math.max(3, Math.min(5, current + 1));
  const catalog = getCoursesForSkillName(destName);
  const met = current >= target;

  return {
    destination: destName,
    steps: [
      {
        order: 1,
        nodeId: destNorm,
        skillName: destName,
        currentLevel: current,
        targetLevel: target,
        status: met ? "completed" : "current",
        hours: met ? 0 : catalog.hours,
        courses: catalog.courses,
        challenge: `Apply ${destName} on a client deliverable and submit evidence for manager validation.`,
        tokensOnVerify: met ? 0 : 120,
      },
    ],
    totalHours: met ? 0 : catalog.hours,
    totalTokens: met ? 0 : 120,
    estimatedWeeks: met ? 0 : Math.max(2, Math.ceil(catalog.hours / 4)),
  };
}

/**
 * Dynamically synchronises the Career Skill Tree nodes with the active employee's live Skills Passport
 * and selected target role profile.
 */
export function computeLiveTreeNodes(
  employeeSkills: Skill[],
  selectedRoleName: string,
): TreeNode[] {
  const empMap = new Map<string, Skill>(employeeSkills.map((s) => [normalize(s.name), s]));
  const roleProfile = ROLE_PROFILES.find((r) => normalize(r.role) === normalize(selectedRoleName));
  const roleTargets = new Map<string, number>(
    (roleProfile?.requiredSkills ?? []).map((r) => [normalize(r.name), r.target]),
  );

  const interim = TREE_NODES.map((node) => {
    const held = empMap.get(normalize(node.name));
    const current = held ? held.level : 0;
    const target = roleTargets.get(normalize(node.name)) ?? node.target;
    const verified =
      held?.validation === "Manager verified" || held?.validation === "Independently assessed";

    let state: TreeNode["state"] = "locked";
    if (current >= target && verified) {
      state = "acquired";
    } else if (current > 0 && current < target) {
      state =
        held?.validation === "Evidence submitted" || current >= target - 1 ? "developing" : "gap";
    } else if (current >= target && !verified) {
      state = "developing";
    } else if (roleTargets.has(normalize(node.name)) || node.prereqs.length === 0) {
      state = "gap";
    } else {
      state = "locked";
    }

    return { ...node, current, target, state };
  });

  const mapById = new Map(interim.map((n) => [n.id, n]));
  return interim.map((node) => {
    if (node.state === "locked" && node.prereqs.length > 0) {
      const prereqsReady = node.prereqs.some((pid) => {
        const p = mapById.get(pid);
        return p && (p.state === "acquired" || p.state === "developing");
      });
      if (prereqsReady) {
        return { ...node, state: "gap" as const };
      }
    }
    return node;
  });
}

/**
 * Generates a structured, personalised Career Quest from real Nexora Learning_Catalog courses
 * mapped to the employee's skill gaps for any target role or vacancy.
 */
export function buildGeneratedQuest(
  employeeName: string,
  employeeSkills: Skill[],
  targetRole: string,
  requiredSkills: { name: string; target: number }[],
  vacancyId?: string,
  employeeId?: string,
  mentorName = "Vikram Singh",
): CareerQuest {
  const empMap = new Map<string, Skill>(employeeSkills.map((s) => [normalize(s.name), s]));
  const gaps = requiredSkills
    .map((req) => ({
      skill: req.name,
      current: empMap.get(normalize(req.name))?.level ?? 0,
      target: req.target,
    }))
    .filter((g) => g.current < g.target);

  const effectiveGaps =
    gaps.length > 0
      ? gaps
      : [{ skill: requiredSkills[0]?.name ?? "Generative AI & LLMs", current: 2, target: 4 }];

  const stamp = Date.now();
  const milestones: QuestMilestone[] = [];
  let step = 1;
  let totalHours = 0;

  effectiveGaps.slice(0, 4).forEach((g) => {
    const course = NEXORA_LEARNING_CATALOG.find(
      (c) => normalize(c.skillName) === normalize(g.skill),
    );
    const hrs = course?.durationHours ?? Math.max(12, (g.target - g.current) * 14);
    totalHours += hrs;
    milestones.push({
      id: `gm-${stamp}-${step}`,
      step,
      title: course
        ? `${course.courseTitle} (${course.courseId})`
        : `${g.skill}: Applied Mastery Module (L${g.current} → L${g.target})`,
      type: course?.leadsToCredential ? "Course" : step === 1 ? "Course" : "Lab",
      skill: g.skill,
      ...(course ? { courseId: course.courseId } : {}),
      duration: `${hrs} h`,
      xp: 125,
      tokens: 80,
      completed: false,
    });
    step += 1;
  });

  const leadSkill = effectiveGaps[0]?.skill ?? "Generative AI & LLMs";
  milestones.push({
    id: `gm-${stamp}-${step}`,
    step,
    title: `Nexora Client Sandbox Capstone for ${targetRole}`,
    type: "Project",
    skill: leadSkill,
    duration: "1 week",
    xp: 170,
    tokens: 115,
    completed: false,
  });
  step += 1;

  milestones.push({
    id: `gm-${stamp}-${step}`,
    step,
    title: `L&D Practical Assessment & Competency Sign-off`,
    type: "Assessment",
    skill: leadSkill,
    duration: "2 h",
    xp: 220,
    tokens: 150,
    completed: false,
  });

  const weeks = Math.max(4, Math.ceil(totalHours / 4));

  return {
    id: `quest-${stamp}`,
    title: `${targetRole} Career Quest`,
    targetRole,
    ...(employeeId ? { employeeId } : {}),
    employeeName,
    ...(vacancyId ? { vacancyId } : {}),
    status: "pending_approval",
    mentor: mentorName,
    estimatedDuration: `${weeks} weeks`,
    xpReward: 440 + effectiveGaps.length * 60,
    tokenReward: 300 + effectiveGaps.length * 50,
    badgeReward: `${targetRole.split(" ")[0]} Pathfinder`,
    skillGaps: effectiveGaps,
    learningObjectives: effectiveGaps.map(
      (g) =>
        `Achieve validated Level ${g.target} capability in ${g.skill} via Nexora Academy & practical assessment`,
    ),
    milestones,
    ldApproved: false,
  };
}
