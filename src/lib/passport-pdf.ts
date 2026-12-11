import {
  DEFAULT_EMPLOYEE_ID,
  getEmployeeCertifications,
  getEmployeeDetail,
  getEmployeeEndorsements,
  getEmployeeProjects,
  levelName,
  type Skill,
} from "./skillverse-data";

export async function buildPassportPdf(
  skills: Skill[],
  lastUpdated: string,
  employeeId = DEFAULT_EMPLOYEE_ID,
): Promise<Blob> {
  const emp = getEmployeeDetail(employeeId);
  const certs = getEmployeeCertifications(employeeId);
  const projects = getEmployeeProjects(employeeId);
  const endorsements = getEmployeeEndorsements(employeeId);

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 44;
  let y = 0;

  const ensure = (space: number) => {
    if (y + space > H - 48) {
      doc.addPage();
      y = 56;
    }
  };
  const heading = (text: string) => {
    ensure(48);
    y += 14;
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(40, 52, 120);
    doc.text(text.toUpperCase(), M, y);
    y += 6;
    doc.setDrawColor(215, 221, 240).line(M, y, W - M, y);
    y += 16;
  };
  const para = (text: string, size = 10, color: [number, number, number] = [60, 66, 90]) => {
    doc
      .setFont("helvetica", "normal")
      .setFontSize(size)
      .setTextColor(...color);
    const lines = doc.splitTextToSize(text, W - M * 2) as string[];
    lines.forEach((line) => {
      ensure(14);
      doc.text(line, M, y);
      y += size + 4;
    });
  };

  doc.setFillColor(24, 32, 82).rect(0, 0, W, 118, "F");
  doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(160, 185, 255);
  doc.text("SKILLVERSE · NEXORA TECHNOLOGIES · DIGITAL SKILLS PASSPORT", M, 40);
  doc.setFontSize(24).setTextColor(255, 255, 255).text(emp.name, M, 72);
  doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(215, 224, 255);
  doc.text(`${emp.role} (${emp.grade}) · ${emp.department} · ${emp.location}`, M, 92);
  doc.text(`Employee ID ${emp.id} · Manager ${emp.manager} · Updated ${lastUpdated}`, M, 108);
  y = 138;

  heading("Skills inventory");
  const cols = [M, M + 210, M + 295, M + 385];
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(110, 118, 145);
  ["Skill", "Category", "Proficiency", "Validation status"].forEach((h, i) =>
    doc.text(h, cols[i] ?? M, y),
  );
  y += 14;
  skills.forEach((k) => {
    ensure(18);
    doc
      .setFont("helvetica", "bold")
      .setFontSize(9.5)
      .setTextColor(30, 36, 70)
      .text(k.name.slice(0, 34), cols[0] ?? M, y);
    doc.setFont("helvetica", "normal").setTextColor(70, 76, 100);
    doc.text(k.category, cols[1] ?? M, y);
    doc.text(`L${k.level} ${levelName(k.level)}`, cols[2] ?? M, y);
    doc.text(k.validation, cols[3] ?? M, y);
    y += 17;
  });

  if (certs.length > 0) {
    heading("Completed courses & certifications");
    certs.forEach((c) =>
      para(
        `${c.name} — ${c.issuer}, ${c.date}${c.verified ? " (verified)" : ""}${c.score ? ` · Score ${c.score}%` : ""}`,
      ),
    );
  }

  if (projects.length > 0) {
    heading("Project contributions");
    projects.forEach((p) => {
      para(`${p.name} (${p.client}) · ${p.role} · ${p.period}`, 10, [30, 36, 70]);
      para(`${p.outcome} Skills: ${p.skills.join(", ")}.`, 9);
      y += 4;
    });
  }

  if (endorsements.length > 0) {
    heading("Delivery & manager endorsements");
    endorsements.forEach((e) => {
      para(`"${e.note}"`, 10);
      para(`— ${e.by}, ${e.role} · ${e.skill} · ${e.date}`, 9, [110, 118, 145]);
      y += 4;
    });
  }

  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
