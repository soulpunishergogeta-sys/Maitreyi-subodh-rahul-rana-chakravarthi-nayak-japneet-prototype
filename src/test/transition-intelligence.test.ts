import { describe, expect, it } from "vitest";
import { buildSkillsByEmployeeMap, INITIAL_QUESTS, TEAM_COHORT } from "@/lib/skillverse-data";
import {
  INITIAL_ADJACENCY_MASTER,
  INITIAL_EMPLOYEE_INTERESTS,
  INITIAL_TRANSITION_INVITATIONS,
  INITIAL_TRANSITION_OUTCOMES,
  NON_TRANSFERABLE_EXAMPLES,
  RADAR_DEMO_PRESETS,
  assessEmployeeTransition,
  buildSkillTransitionQuest,
  computeAllWorkforceTransitions,
  computeIndustryVsInternalMatrix,
  computeOpportunityRadar,
  type TransitionOutcomeRecord,
} from "@/lib/transition-intelligence";

describe("Skill Adjacency & Workforce Transition Intelligence Engine", () => {
  const skillsByEmp = buildSkillsByEmployeeMap();

  it("maintains rich Technology, HR, and Business adjacency relationships with all metadata fields", () => {
    const domains = new Set(INITIAL_ADJACENCY_MASTER.map((r) => r.category));
    expect(domains.has("Technology")).toBe(true);
    expect(domains.has("Human Resources")).toBe(true);
    expect(domains.has("Business")).toBe(true);
    expect(INITIAL_ADJACENCY_MASTER.length).toBeGreaterThanOrEqual(30);
    expect(NON_TRANSFERABLE_EXAMPLES.length).toBeGreaterThanOrEqual(3);

    for (const rel of INITIAL_ADJACENCY_MASTER) {
      expect(rel.sourceSkill.length).toBeGreaterThan(0);
      expect(rel.targetSkill.length).toBeGreaterThan(0);
      expect(rel.adjacencyScore).toBeGreaterThanOrEqual(25);
      expect(rel.adjacencyScore).toBeLessThanOrEqual(100);
      expect(rel.expectedLearningHours).toBeGreaterThan(0);
      expect(rel.expectedWeeks).toBeGreaterThan(0);
      expect(rel.transferableConcepts.length).toBeGreaterThan(0);
      expect(rel.newConceptsToLearn.length).toBeGreaterThan(0);
    }
  });

  it("computes employee-specific A–G feasibility separating Beginning, Completing, and Proficiency outcomes", () => {
    const arjun = TEAM_COHORT.find((e) => e.id === "NX10002")!;
    const awsToAzure = INITIAL_ADJACENCY_MASTER.find(
      (r) => r.sourceSkill === "AWS" && r.targetSkill === "Microsoft Azure",
    )!;
    expect(arjun).toBeDefined();
    expect(awsToAzure).toBeDefined();

    // Undeclared interest -> likelihoodToBegin must clearly flag Unknown (Consent Needed)
    const unknownAssess = assessEmployeeTransition({
      employee: arjun,
      liveSkills: skillsByEmp[arjun.id] ?? [],
      relation: awsToAzure,
      interestStatus: "unknown",
      invitations: [],
      quests: INITIAL_QUESTS,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    });
    expect(unknownAssess).not.toBeNull();
    expect(unknownAssess!.likelihoodToBegin.label).toBe("Unknown (Consent Needed)");
    expect(unknownAssess!.likelihoodToComplete.score).toBeGreaterThan(0);
    expect(unknownAssess!.likelihoodToAchieveProficiency.score).toBeGreaterThan(0);
    // Experienced AWS holder should have customised effort reduced below baseline
    expect(unknownAssess!.estimatedHours).toBeLessThan(awsToAzure.expectedLearningHours);
    expect(unknownAssess!.effortReductionPct).toBeGreaterThan(0);

    // Expressed interest -> likelihoodToBegin moves out of Unknown
    const interestedAssess = assessEmployeeTransition({
      employee: arjun,
      liveSkills: skillsByEmp[arjun.id] ?? [],
      relation: awsToAzure,
      interestStatus: "interested",
      invitations: [],
      quests: INITIAL_QUESTS,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    });
    expect(interestedAssess!.likelihoodToBegin.label).not.toBe("Unknown (Consent Needed)");
    expect(interestedAssess!.likelihoodToBegin.score).toBeGreaterThan(60);
  });

  it("powers Demo 1 (Azure 25 FTE), Demo 2 (Python -> Java), and Demo 3 (HR Analytics) with live supply recalculation", () => {
    const allTransitions = computeAllWorkforceTransitions({
      skillsByEmployee: skillsByEmp,
      adjacencyList: INITIAL_ADJACENCY_MASTER,
      employeeInterests: INITIAL_EMPLOYEE_INTERESTS,
      invitations: INITIAL_TRANSITION_INVITATIONS,
      quests: INITIAL_QUESTS,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    });

    const azurePreset = RADAR_DEMO_PRESETS.find((p) => p.id === "demo-azure")!;
    const javaPreset = RADAR_DEMO_PRESETS.find((p) => p.id === "demo-java")!;
    const hrPreset = RADAR_DEMO_PRESETS.find((p) => p.id === "demo-hr-analytics")!;

    for (const preset of [azurePreset, javaPreset, hrPreset]) {
      const radar = computeOpportunityRadar({
        targetSkill: preset.targetSkill,
        forecastDemand: preset.forecastDemand12m,
        orgBaselineSupply: preset.orgBaselineSupply,
        externalHireCostInr: preset.externalHireCostInr,
        externalTimeWeeks: preset.externalTimeWeeks,
        internalReskillCostInr: preset.internalReskillCostInr,
        allTransitions,
        skillsByEmployee: skillsByEmp,
        outcomes: INITIAL_TRANSITION_OUTCOMES,
      });
      expect(radar.adjacentCandidates.length).toBeGreaterThan(0);
      expect(radar.scenarios).toHaveLength(3);
      expect(radar.scenarios.map((s) => s.id)).toEqual(["external", "internal", "hybrid"]);
    }

    // Simulate a live validated Transition Quest completing for Microsoft Azure
    const before = computeOpportunityRadar({
      targetSkill: azurePreset.targetSkill,
      forecastDemand: azurePreset.forecastDemand12m,
      orgBaselineSupply: azurePreset.orgBaselineSupply,
      externalHireCostInr: azurePreset.externalHireCostInr,
      externalTimeWeeks: azurePreset.externalTimeWeeks,
      internalReskillCostInr: azurePreset.internalReskillCostInr,
      allTransitions,
      skillsByEmployee: skillsByEmp,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    });

    const liveOutcome: TransitionOutcomeRecord = {
      id: "out-live-test",
      employeeId: "NX10002",
      employeeName: "Arjun Reddy",
      sourceSkill: "AWS",
      targetSkill: "Microsoft Azure",
      completedDate: "11 Dec 2026",
      assessmentScore: 92,
      weeksTaken: 5,
      validatedLevel: 3,
      source: "Live Quest Validation",
    };

    const after = computeOpportunityRadar({
      targetSkill: azurePreset.targetSkill,
      forecastDemand: azurePreset.forecastDemand12m,
      orgBaselineSupply: azurePreset.orgBaselineSupply,
      externalHireCostInr: azurePreset.externalHireCostInr,
      externalTimeWeeks: azurePreset.externalTimeWeeks,
      internalReskillCostInr: azurePreset.internalReskillCostInr,
      allTransitions,
      skillsByEmployee: skillsByEmp,
      outcomes: [liveOutcome, ...INITIAL_TRANSITION_OUTCOMES],
    });

    expect(after.liveNewlyValidated).toBe(before.liveNewlyValidated + 1);
    expect(after.currentSupply).toBe(before.currentSupply + 1);
    expect(after.existingGap).toBe(Math.max(0, before.existingGap - 1));
  });

  it("builds customised multi-stage Transition Career Quests skipping basics", () => {
    const arjun = TEAM_COHORT.find((e) => e.id === "NX10002")!;
    const awsToAzure = INITIAL_ADJACENCY_MASTER.find(
      (r) => r.sourceSkill === "AWS" && r.targetSkill === "Microsoft Azure",
    )!;
    const assessment = assessEmployeeTransition({
      employee: arjun,
      liveSkills: skillsByEmp[arjun.id] ?? [],
      relation: awsToAzure,
      interestStatus: "interested",
      invitations: [],
      quests: INITIAL_QUESTS,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    })!;

    const quest = buildSkillTransitionQuest({ assessment, relation: awsToAzure });
    expect(quest.title).toContain("AWS");
    expect(quest.title).toContain("Microsoft Azure");
    expect(quest.milestones.length).toBeGreaterThanOrEqual(6);
    expect(quest.status).toBe("pending_approval");
    expect(quest.skillGaps[0]?.skill).toBe("Microsoft Azure");
  });

  it("populates all four Industry vs Internal Workforce Gap Quadrants", () => {
    const allTransitions = computeAllWorkforceTransitions({
      skillsByEmployee: skillsByEmp,
      adjacencyList: INITIAL_ADJACENCY_MASTER,
      employeeInterests: INITIAL_EMPLOYEE_INTERESTS,
      invitations: INITIAL_TRANSITION_INVITATIONS,
      quests: INITIAL_QUESTS,
      outcomes: INITIAL_TRANSITION_OUTCOMES,
    });
    const matrix = computeIndustryVsInternalMatrix(allTransitions, INITIAL_ADJACENCY_MASTER);
    const quads = new Set(matrix.map((m) => m.quadrant));
    expect(quads.has("sustain")).toBe(true);
    expect(quads.has("transition_out")).toBe(true);
    expect(quads.has("urgent_gap")).toBe(true);
    expect(quads.has("emerging_opportunity")).toBe(true);
  });
});
