const FILLER_PHRASES = [
  "you know",
  "sort of",
  "kind of",
  "i mean",
  "so yeah",
  "um",
  "uh",
  "er",
  "ah",
  "hmm",
  "like",
  "actually",
  "basically",
  "literally",
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function analyzeSpeech(text = "", durationSec = 0) {
  const clean = String(text || "").trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const safeDuration = Math.max(0, Math.round(durationSec));

  const wpm =
    wordCount > 0 && safeDuration >= 2
      ? Math.round((wordCount / safeDuration) * 60)
      : 0;

  let paceLabel = "Waiting";
  if (wpm > 0) {
    if (wpm < 105) paceLabel = "Too Slow";
    else if (wpm <= 160) paceLabel = "Optimal";
    else paceLabel = "Too Fast";
  }

  const lower = clean.toLowerCase();
  const fillerMap = new Map();
  let fillerCount = 0;

  // Check multi-word phrases first, mask them so single words aren't double-counted
  let masked = lower;
  for (const phrase of FILLER_PHRASES) {
    const regex = new RegExp(`\\b${escapeRegex(phrase)}\\b`, "gi");
    const matches = masked.match(regex);
    if (matches && matches.length > 0) {
      fillerMap.set(phrase, (fillerMap.get(phrase) || 0) + matches.length);
      fillerCount += matches.length;
      masked = masked.replace(regex, " ");
    }
  }

  const fillerWords = Array.from(fillerMap.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count);

  // Compute Clarity Score (0–100)
  let clarityScore = 100;
  if (wordCount === 0) {
    clarityScore = 0;
  } else {
    const fillerRatio = fillerCount / Math.max(wordCount, 1);
    clarityScore -= Math.min(45, Math.round(fillerRatio * 220));
    if (paceLabel === "Too Slow" || paceLabel === "Too Fast") {
      clarityScore -= 12;
    }
    if (wordCount < 12) {
      clarityScore -= 15;
    }
    clarityScore = Math.max(20, Math.min(100, clarityScore));
  }

  return {
    wordCount,
    durationSec: safeDuration,
    wpm,
    fillerCount,
    fillerWords,
    paceLabel,
    clarityScore,
  };
}

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function parseNumericRating(ratingStr) {
  const match = String(ratingStr || "").match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (Number.isNaN(val)) return null;
  // Normalize 10-point scores gracefully to 5-point scale if > 5
  return val > 5 ? Number((val / 2).toFixed(1)) : val;
}
