import { describe, expect, it } from "vitest";
import {
  buildGeneratedQuest,
  computeJobMatch,
  findSkillRoute,
  toMinimalSkills,
} from "@/lib/matching";
import {
  INITIAL_SKILLS,
  INITIAL_VACANCIES,
  NEXORA_EMPLOYEES,
  NEXORA_SKILL_TAXONOMY,
  NEXORA_TRANSFERABLE_SKILLS,
} from "@/lib/skillverse-data";

describe("Nexora Internal Marketplace Matching & Transferable Skill Pathfinder", () => {
  it("loads the full Nexora Technologies dataset cleanly", () => {
    expect(NEXORA_EMPLOYEES.length).toBe(20);
    expect(NEXORA_SKILL_TAXONOMY.length).toBe(45);
    expect(NEXORA_TRANSFERABLE_SKILLS.length).toBe(35);
    expect(INITIAL_VACANCIES.length).toBe(17);
    const totalReqs = INITIAL_VACANCIES.reduce((s, v) => s + v.openings, 0);
    expect(totalReqs).toBe(335);
  });

  it("computes transparent Nexora weighted Role Fit scores for Ananya Iyer", () => {
    const empSkills = toMinimalSkills(INITIAL_SKILLS);
    const srSwe = INITIAL_VACANCIES.find((v) => v.roleId === "R02")!;
    const match = computeJobMatch(empSkills, srSwe);

    expect(match.score).toBeGreaterThanOrEqual(80);
    expect(match.category).toBe("Ready Now");
    expect(match.matchingSkills.length).toBeGreaterThan(0);
    expect(match.explanation.length).toBeGreaterThan(10);
  });

  it("raises ML / GenAI Engineer match score when missing skills are verified", () => {
    const mlRole = INITIAL_VACANCIES.find((v) => v.roleId === "R10")!;
    const before = computeJobMatch(toMinimalSkills(INITIAL_SKILLS), mlRole);

    const upgraded = [
      ...toMinimalSkills(INITIAL_SKILLS),
      { name: "Machine Learning", level: 3, verified: true },
      { name: "Generative AI & LLMs", level: 4, verified: true },
      { name: "Retrieval-Augmented Generation (RAG)", level: 4, verified: true },
      { name: "MLOps / LLMOps", level: 3, verified: true },
    ];
    const after = computeJobMatch(upgraded, mlRole);

    expect(after.score).toBeGreaterThan(before.score);
  });

  it("finds a Transferable_Skills route to Agentic AI Frameworks", () => {
    const route = findSkillRoute(INITIAL_SKILLS, "Agentic AI Frameworks");
    expect(route.destination).toBe("Agentic AI Frameworks");
    expect(route.steps.length).toBeGreaterThanOrEqual(2);
    expect(route.steps.at(-1)?.skillName).toBe("Agentic AI Frameworks");
    expect(route.totalHours).toBeGreaterThan(0);
    expect(route.totalTokens).toBeGreaterThan(0);
  });

  it("generates a milestone-based Career Quest backed by Nexora Academy courses", () => {
    const quest = buildGeneratedQuest("Ananya Iyer", INITIAL_SKILLS, "ML / GenAI Engineer", [
      { name: "Retrieval-Augmented Generation (RAG)", target: 4 },
      { name: "MLOps / LLMOps", target: 3 },
    ]);
    expect(quest.skillGaps.length).toBe(2);
    expect(quest.milestones.length).toBeGreaterThanOrEqual(4);
    expect(quest.tokenReward).toBeGreaterThan(0);
  });
});
