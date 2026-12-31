import express from "express";
import { MockInterview } from "../models/MockInterview.js";
import { UserAnswer } from "../models/UserAnswer.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.use(authMiddleware);

function parseNumericRating(ratingStr) {
  const match = String(ratingStr || "").match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (Number.isNaN(val)) return null;
  return val > 5 ? Number((val / 2).toFixed(1)) : val;
}

function toDayKey(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function computeStreakDays(dates) {
  const uniqueDays = new Set(dates.map(toDayKey).filter(Boolean));
  if (uniqueDays.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  // Allow streak to start from today or yesterday
  const todayKey = toDayKey(cursor);
  if (!uniqueDays.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (uniqueDays.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

router.get("/", async (req, res) => {
  try {
    const ownerKeys = [req.user.email, req.user.id].filter(Boolean);
    const interviews = await MockInterview.find({
      createdBy: { $in: ownerKeys },
    })
      .sort({ createdTimestamp: 1 })
      .lean();

    const mockIds = interviews.map((i) => i.mockId);
    const answers = mockIds.length
      ? await UserAnswer.find({ mockIdRef: { $in: mockIds } })
          .sort({ createdTimestamp: 1 })
          .lean()
      : [];

    const interviewById = new Map(interviews.map((i) => [i.mockId, i]));

    // Group answers per interview for trend chart
    const answersByMockId = new Map();
    for (const ans of answers) {
      if (!answersByMockId.has(ans.mockIdRef)) {
        answersByMockId.set(ans.mockIdRef, []);
      }
      answersByMockId.get(ans.mockIdRef).push(ans);
    }

    const ratingTrend = [];
    for (const interview of interviews) {
      const list = answersByMockId.get(interview.mockId) || [];
      if (!list.length) continue;

      const ratings = list
        .map((a) => parseNumericRating(a.rating))
        .filter((v) => v != null);
      const withMetrics = list.filter(
        (a) => a.speechMetrics && a.speechMetrics.wordCount > 0
      );

      const avgRating = ratings.length
        ? Number(
            (ratings.reduce((s, v) => s + v, 0) / ratings.length).toFixed(1)
          )
        : 0;
      const avgWpm = withMetrics.length
        ? Math.round(
            withMetrics.reduce((s, a) => s + (a.speechMetrics.wpm || 0), 0) /
              withMetrics.length
          )
        : 0;
      const avgClarity = withMetrics.length
        ? Math.round(
            withMetrics.reduce(
              (s, a) => s + (a.speechMetrics.clarityScore || 0),
              0
            ) / withMetrics.length
          )
        : 0;
      const fillers = withMetrics.reduce(
        (s, a) => s + (a.speechMetrics.fillerCount || 0),
        0
      );

      const shortRole =
        interview.jobPosition.length > 14
          ? interview.jobPosition.slice(0, 12) + "…"
          : interview.jobPosition;

      ratingTrend.push({
        mockId: interview.mockId,
        label: shortRole,
        role: interview.jobPosition,
        date: interview.createdAt,
        roundType: interview.roundType || "Technical",
        rating: avgRating,
        wpm: avgWpm,
        clarity: avgClarity,
        fillers,
        answered: list.length,
      });
    }

    // Overall aggregates
    const allRatings = answers
      .map((a) => parseNumericRating(a.rating))
      .filter((v) => v != null);
    const allWithMetrics = answers.filter(
      (a) => a.speechMetrics && a.speechMetrics.wordCount > 0
    );

    const avgRating = allRatings.length
      ? Number(
          (allRatings.reduce((s, v) => s + v, 0) / allRatings.length).toFixed(1)
        )
      : null;
    const avgWpm = allWithMetrics.length
      ? Math.round(
          allWithMetrics.reduce((s, a) => s + (a.speechMetrics.wpm || 0), 0) /
            allWithMetrics.length
        )
      : 0;
    const avgClarity = allWithMetrics.length
      ? Math.round(
          allWithMetrics.reduce(
            (s, a) => s + (a.speechMetrics.clarityScore || 0),
            0
          ) / allWithMetrics.length
        )
      : 0;
    const totalFillers = allWithMetrics.reduce(
      (s, a) => s + (a.speechMetrics.fillerCount || 0),
      0
    );

    // Round type & difficulty breakdown
    const roundStatsMap = new Map();
    const difficultyStatsMap = new Map();
    const fillerTotalsMap = new Map();

    for (const ans of answers) {
      const parent = interviewById.get(ans.mockIdRef);
      const rType = parent?.roundType || "Technical";
      const diff = parent?.difficulty || "Intermediate";
      const numRating = parseNumericRating(ans.rating);

      if (!roundStatsMap.has(rType)) {
        roundStatsMap.set(rType, {
          roundType: rType,
          ratings: [],
          claries: [],
          wpms: [],
          count: 0,
        });
      }
      const rEntry = roundStatsMap.get(rType);
      rEntry.count += 1;
      if (numRating != null) rEntry.ratings.push(numRating);
      if (ans.speechMetrics?.clarityScore)
        rEntry.claries.push(ans.speechMetrics.clarityScore);
      if (ans.speechMetrics?.wpm) rEntry.wpms.push(ans.speechMetrics.wpm);

      if (!difficultyStatsMap.has(diff)) {
        difficultyStatsMap.set(diff, { difficulty: diff, ratings: [], count: 0 });
      }
      const dEntry = difficultyStatsMap.get(diff);
      dEntry.count += 1;
      if (numRating != null) dEntry.ratings.push(numRating);

      if (Array.isArray(ans.speechMetrics?.fillerWords)) {
        for (const fw of ans.speechMetrics.fillerWords) {
          if (fw?.word) {
            fillerTotalsMap.set(
              fw.word,
              (fillerTotalsMap.get(fw.word) || 0) + (fw.count || 1)
            );
          }
        }
      }
    }

    const roundBreakdown = Array.from(roundStatsMap.values())
      .map((r) => ({
        roundType: r.roundType,
        avgRating: r.ratings.length
          ? Number(
              (r.ratings.reduce((a, b) => a + b, 0) / r.ratings.length).toFixed(
                1
              )
            )
          : 0,
        avgClarity: r.claries.length
          ? Math.round(r.claries.reduce((a, b) => a + b, 0) / r.claries.length)
          : 0,
        avgWpm: r.wpms.length
          ? Math.round(r.wpms.reduce((a, b) => a + b, 0) / r.wpms.length)
          : 0,
        answersCount: r.count,
      }))
      .sort((a, b) => b.avgRating - a.avgRating);

    const difficultyBreakdown = Array.from(difficultyStatsMap.values()).map(
      (d) => ({
        difficulty: d.difficulty,
        avgRating: d.ratings.length
          ? Number(
              (d.ratings.reduce((a, b) => a + b, 0) / d.ratings.length).toFixed(
                1
              )
            )
          : 0,
        answersCount: d.count,
      })
    );

    const topFillers = Array.from(fillerTotalsMap.entries())
      .map(([word, count]) => ({ word, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const activityDates = [
      ...interviews.map((i) => i.createdTimestamp).filter(Boolean),
      ...answers.map((a) => a.createdTimestamp).filter(Boolean),
    ];

    return res.json({
      overview: {
        totalInterviews: interviews.length,
        totalAnswers: answers.length,
        avgRating,
        avgWpm,
        avgClarity,
        totalFillers,
        resumeInterviews: interviews.filter((i) => i.hasResume).length,
        streakDays: computeStreakDays(activityDates),
      },
      strongestRound: roundBreakdown[0] || null,
      weakestRound:
        roundBreakdown.length > 1
          ? roundBreakdown[roundBreakdown.length - 1]
          : null,
      ratingTrend,
      roundBreakdown,
      difficultyBreakdown,
      topFillers,
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return res.status(500).json({ error: "Failed to load analytics" });
  }
});

export default router;
