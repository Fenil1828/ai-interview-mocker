import express from "express";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { MockInterview } from "../models/MockInterview.js";
import { UserAnswer } from "../models/UserAnswer.js";
import { Subscription } from "../models/Subscription.js";
import { FREE_INTERVIEW_LIMIT } from "./payments.js";
import { authMiddleware } from "../middleware/auth.js";
import { cleanJsonResponse, generateGeminiText } from "../utils/gemini.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", async (req, res) => {
  try {
    const {
      jobPosition,
      jobDesc,
      jobExperience,
      roundType = "Technical",
      difficulty = "Intermediate",
      timerSeconds = 90,
      resumeText = "",
      resumeFileName = "",
    } = req.body;
    if (!jobPosition || !jobDesc || jobExperience === undefined) {
      return res.status(400).json({
        error: "jobPosition, jobDesc, and jobExperience are required",
      });
    }

    // Enforce free-plan 3 interview limit for non-Pro users
    const subscription = await Subscription.findOne({
      userId: req.user.id,
    }).lean();
    const isPro =
      subscription?.plan === "pro" && subscription?.status === "active";

    if (!isPro) {
      const existingCount = await MockInterview.countDocuments({
        createdBy: { $in: [req.user.email, req.user.id].filter(Boolean) },
      });
      if (existingCount >= FREE_INTERVIEW_LIMIT) {
        return res.status(403).json({
          error: `Free plan limit reached (${FREE_INTERVIEW_LIMIT} mock interviews). Upgrade to Pro for unlimited interviews.`,
          code: "LIMIT_REACHED",
          interviewCount: existingCount,
          freeLimit: FREE_INTERVIEW_LIMIT,
        });
      }
    }

    const questionCount = process.env.INTERVIEW_QUESTION_COUNT || "5";
    const allowedRounds = [
      "Technical",
      "HR / Behavioral",
      "System Design",
      "Rapid Fire",
    ];
    const allowedDifficulties = ["Beginner", "Intermediate", "Senior"];
    const safeRound = allowedRounds.includes(roundType)
      ? roundType
      : "Technical";
    const safeDifficulty = allowedDifficulties.includes(difficulty)
      ? difficulty
      : "Intermediate";
    const safeTimer = [0, 60, 90, 120].includes(Number(timerSeconds))
      ? Number(timerSeconds)
      : 90;

    const roundGuidance = {
      Technical:
        "Focus on core technical concepts, problem solving, debugging, and practical implementation details.",
      "HR / Behavioral":
        "Focus on behavioral, teamwork, conflict resolution, leadership, and STAR-method situational questions.",
      "System Design":
        "Focus on architecture, scalability, database choices, APIs, caching, reliability, and engineering trade-offs.",
      "Rapid Fire":
        "Ask crisp, direct, fast-paced questions answerable clearly in under 60 seconds.",
    }[safeRound];

    const cleanResume = String(resumeText || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 6000);
    const hasResume = cleanResume.length >= 40;

    const resumeSection = hasResume
      ? `\n\nCANDIDATE RESUME (use this heavily — ask deep, specific follow-up questions about their REAL projects, internships, work experience, tools, and technical decisions mentioned in this resume):\n"""\n${cleanResume}\n"""\n`
      : "";

    const inputPrompt =
      "Job position: " +
      jobPosition +
      ", Job Description: " +
      jobDesc +
      ", Years of Experience: " +
      jobExperience +
      ", Interview Round Type: " +
      safeRound +
      ", Difficulty Level: " +
      safeDifficulty +
      ". " +
      roundGuidance +
      resumeSection +
      " Give us " +
      questionCount +
      " interview questions along with ideal answers in JSON format as an array with 'question' and 'answer' fields only.";

    const rawText = await generateGeminiText(inputPrompt);
    const mockJsonResp = cleanJsonResponse(rawText);

    // Validate JSON before saving
    JSON.parse(mockJsonResp);

    const created = await MockInterview.create({
      mockId: uuidv4(),
      jsonMockResp: mockJsonResp,
      jobPosition,
      jobDesc,
      jobExperience: String(jobExperience),
      roundType: safeRound,
      difficulty: safeDifficulty,
      timerSeconds: safeTimer,
      hasResume,
      resumeFileName: hasResume ? String(resumeFileName || "").slice(0, 120) : undefined,
      createdBy: req.user.email,
      createdAt: moment().format("DD-MM-yyyy"),
    });

    return res.status(201).json({ mockId: created.mockId, interview: created });
  } catch (err) {
    console.error("Create interview error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to create mock interview" });
  }
});

router.get("/", async (req, res) => {
  try {
    const interviews = await MockInterview.find({ createdBy: req.user.email }).sort({
      createdTimestamp: -1,
    });
    return res.json(interviews);
  } catch (err) {
    console.error("List interviews error:", err);
    return res.status(500).json({ error: "Failed to fetch interviews" });
  }
});

router.get("/:mockId", async (req, res) => {
  try {
    const interview = await MockInterview.findOne({ mockId: req.params.mockId });
    if (!interview) {
      return res.status(404).json({ error: "Interview not found" });
    }
    return res.json(interview);
  } catch (err) {
    console.error("Get interview error:", err);
    return res.status(500).json({ error: "Failed to fetch interview" });
  }
});

router.delete("/:mockId", async (req, res) => {
  try {
    const ownerKeys = [req.user.email, req.user.id].filter(Boolean);
    const deleted = await MockInterview.findOneAndDelete({
      mockId: req.params.mockId,
      createdBy: { $in: ownerKeys },
    });

    if (!deleted) {
      return res.status(404).json({ error: "Interview not found" });
    }

    await UserAnswer.deleteMany({ mockIdRef: req.params.mockId });

    return res.json({ success: true, mockId: req.params.mockId });
  } catch (err) {
    console.error("Delete interview error:", err);
    return res.status(500).json({ error: "Failed to delete interview" });
  }
});

export default router;
