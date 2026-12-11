import { describe, expect, it } from "vitest";
import { suggestSkills } from "@/lib/suggest";

describe("suggestSkills", () => {
  it("suggests the five skills for the attendance dashboard description", () => {
    const names = suggestSkills(
      "I developed an automated Excel dashboard to analyse attendance and absenteeism trends.",
    ).map((s) => s.name);
    expect(names).toEqual([
      "Excel Automation",
      "Data Analysis",
      "Dashboard Development",
      "HR Analytics",
      "Workforce Reporting",
    ]);
  });
});
