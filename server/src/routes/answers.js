import express from "express";
import moment from "moment";
import { UserAnswer } from "../models/UserAnswer.js";
import { authMiddleware } from "../middleware/auth.js";
import { cleanJsonResponse, generateGeminiText } from "../utils/gemini.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", async (req, res) => {
  try {
    const { mockIdRef, question, correctAns, userAns, speechMetrics } = req.body;
    if (!mockIdRef || !question || !userAns) {
      return res
        .status(400)
        .json({ error: "mockIdRef, question, and userAns are required" });
    }

    const feedbackPrompt =
      "Question:" +
      question +
      ", User Answer:" +
      userAns +
      ",Depends on question and user answer for give interview question " +
      " please give us rating for answer and feedback as area of improvmenet if any " +
      "in just 3 to 5 lines to improve it in JSON format with rating field and feedback field";

    const rawText = await generateGeminiText(feedbackPrompt);
    const mockJsonResp = cleanJsonResponse(rawText);
    const jsonFeedbackResp = JSON.parse(mockJsonResp);

    const saved = await UserAnswer.create({
      mockIdRef,
      question,
      correctAns,
      userAns,
      feedback: jsonFeedbackResp?.feedback,
      rating: String(jsonFeedbackResp?.rating ?? ""),
      userEmail: req.user.email,
      speechMetrics: speechMetrics && typeof speechMetrics === "object" ? speechMetrics : undefined,
      createdAt: moment().format("DD-MM-yyyy"),
    });

    return res.status(201).json(saved);
  } catch (err) {
    console.error("Save answer error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to evaluate and save answer" });
  }
});

router.get("/:mockId", async (req, res) => {
  try {
    const answers = await UserAnswer.find({ mockIdRef: req.params.mockId }).sort({
      createdTimestamp: 1,
    });
    return res.json(answers);
  } catch (err) {
    console.error("Get feedback error:", err);
    return res.status(500).json({ error: "Failed to fetch feedback" });
  }
});

export default router;
