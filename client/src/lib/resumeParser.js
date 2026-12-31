import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractTextFromPdf(file) {
  if (!file) throw new Error("No file selected");
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please upload a PDF file (.pdf)");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("PDF must be smaller than 8 MB");
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageTexts = [];
  const maxPages = Math.min(pdf.numPages, 6);

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    pageTexts.push(strings.join(" "));
  }

  const text = pageTexts.join("\n").replace(/\s+/g, " ").trim();
  if (text.length < 30) {
    throw new Error(
      "Could not extract readable text from this PDF (it may be a scanned image)."
    );
  }

  return {
    text: text.slice(0, 6000),
    pageCount: pdf.numPages,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
