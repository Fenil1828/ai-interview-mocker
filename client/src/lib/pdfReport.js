import { jsPDF } from "jspdf";
import { formatDuration } from "./speechAnalytics";

const PRIMARY = [72, 69, 210]; // #4845D2
const DARK = [17, 24, 39];
const MUTED = [107, 114, 128];
const BORDER = [229, 231, 235];
const LIGHT_BG = [249, 250, 251];

export function downloadInterviewPdfReport({
  interview,
  feedbackList = [],
  summary = {},
}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > pageHeight - 54) {
      doc.addPage();
      y = margin;
    }
  };

  // Top Header Band
  doc.setFillColor(...PRIMARY);
  doc.rect(0, 0, pageWidth, 86, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Kovai.", margin, 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(224, 226, 255);
  doc.text("AI Interview Performance Report", margin, 60);

  doc.setFontSize(9);
  doc.setTextColor(224, 226, 255);
  const dateText = interview?.createdAt || new Date().toLocaleDateString("en-IN");
  doc.text(`Date: ${dateText}`, pageWidth - margin, 40, { align: "right" });
  if (interview?.roundType || interview?.difficulty) {
    doc.text(
      `${interview?.roundType || "Technical"} • ${
        interview?.difficulty || "Intermediate"
      }`,
      pageWidth - margin,
      58,
      { align: "right" }
    );
  }

  y = 112;

  // Candidate / Role Header
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(interview?.jobPosition || "Mock Interview", margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  const metaLine = [
    `Experience: ${interview?.jobExperience || "—"} yrs`,
    interview?.jobDesc ? `Tech Stack: ${interview.jobDesc}` : null,
  ]
    .filter(Boolean)
    .join("   |   ");
  const wrappedMeta = doc.splitTextToSize(metaLine, contentWidth);
  doc.text(wrappedMeta, margin, y);
  y += wrappedMeta.length * 13 + 12;

  // KPI Summary Strip
  const kpis = [
    {
      label: "OVERALL RATING",
      value: summary.avgRating != null ? `${summary.avgRating} / 5` : "—",
    },
    {
      label: "ANSWERED",
      value: `${feedbackList.length} Qs`,
    },
    {
      label: "AVG PACE",
      value: summary.avgWpm > 0 ? `${summary.avgWpm} WPM` : "—",
    },
    {
      label: "FILLER WORDS",
      value: `${summary.totalFillers ?? 0}`,
    },
    {
      label: "AVG CLARITY",
      value: summary.avgClarity > 0 ? `${summary.avgClarity}/100` : "—",
    },
  ];

  const gap = 8;
  const boxW = (contentWidth - gap * (kpis.length - 1)) / kpis.length;
  const boxH = 52;

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (boxW + gap);
    doc.setFillColor(...LIGHT_BG);
    doc.setDrawColor(...BORDER);
    doc.roundedRect(x, y, boxW, boxH, 6, 6, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(kpi.label, x + 10, y + 19);

    doc.setFontSize(12.5);
    doc.setTextColor(...DARK);
    doc.text(kpi.value, x + 10, y + 39);
  });

  y += boxH + 26;

  // Section Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...DARK);
  doc.text("Question-by-Question Evaluation", margin, y);
  y += 8;

  doc.setDrawColor(...BORDER);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;

  const drawField = (label, value, bgRgb, labelRgb) => {
    const text = String(value || "—");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const lines = doc.splitTextToSize(text, contentWidth - 24);
    const blockH = lines.length * 12.5 + 24;
    ensureSpace(blockH + 8);

    doc.setFillColor(...bgRgb);
    doc.roundedRect(margin, y, contentWidth, blockH, 5, 5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...labelRgb);
    doc.text(label, margin + 12, y + 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    doc.setTextColor(...DARK);
    doc.text(lines, margin + 12, y + 27);

    y += blockH + 8;
  };

  feedbackList.forEach((item, index) => {
    const qLines = doc.splitTextToSize(
      `Q${index + 1}. ${item.question || ""}`,
      contentWidth - 78
    );
    ensureSpace(qLines.length * 14 + 90);

    // Question Row + Rating Badge
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...DARK);
    doc.text(qLines, margin, y + 12);

    const badgeText = `Rating: ${item.rating || "—"}`;
    doc.setFillColor(238, 240, 255);
    doc.roundedRect(pageWidth - margin - 72, y - 1, 72, 18, 9, 9, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...PRIMARY);
    doc.text(badgeText, pageWidth - margin - 36, y + 11, { align: "center" });

    y += qLines.length * 14 + 8;

    // Optional Speech Metrics Line
    if (item.speechMetrics && item.speechMetrics.wordCount > 0) {
      const sm = item.speechMetrics;
      const metricsLine = [
        sm.wpm > 0 ? `Pace: ${sm.wpm} WPM (${sm.paceLabel})` : null,
        sm.durationSec > 0 ? `Duration: ${formatDuration(sm.durationSec)}` : null,
        `Fillers: ${sm.fillerCount ?? 0}`,
        `Clarity: ${sm.clarityScore ?? 0}/100`,
      ]
        .filter(Boolean)
        .join("   •   ");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(...MUTED);
      doc.text(metricsLine, margin, y);
      y += 14;
    }

    drawField("YOUR ANSWER", item.userAns, [254, 242, 242], [153, 27, 27]);
    drawField("IDEAL ANSWER", item.correctAns, [240, 253, 244], [22, 101, 52]);
    drawField("AI FEEDBACK", item.feedback, [239, 246, 255], PRIMARY);

    y += 10;
  });

  // Page Footers
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER);
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("Generated by Kovai AI Interview Coach", margin, pageHeight - 21);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 21, {
      align: "right",
    });
  }

  const safeName = (interview?.jobPosition || "interview")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  doc.save(`kovai-report-${safeName || "interview"}.pdf`);
}
