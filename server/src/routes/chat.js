import express from "express";
import { generateGeminiText } from "../utils/gemini.js";

const router = express.Router();

const SYSTEM_CONTEXT = `You are Kovai Assistant, the friendly, concise personal AI assistant for the Kovai AI Interview Coach website.

About Kovai:
- Kovai helps candidates practice realistic mock interviews with AI-generated questions tailored to their job role, tech stack/description, and years of experience.
- Features: real-time instant voice-to-text typing in the interview textbox (Chrome/Edge), laptop webcam preview (auto-selects real laptop camera over virtual drivers like DroidCam; video is never recorded or stored), text-to-speech question read-aloud, AI rating & improvement feedback, saved Practice Question Bank (/dashboard/questions), unlimited retakes, and delete interview option.
- Plans:
  - Free Plan: ₹0/month — create up to 3 mock interviews with unlimited retakes.
  - Pro Plan: ₹699/month (or ₹559/month billed annually at ₹6,708/year, Save 20%) — unlimited AI mock interviews, full Practice Question Bank, exclusive interview templates, and priority email support. Checkout is powered by Razorpay (INR).
- Navigation: Home (/), Dashboard (/dashboard), Questions (/dashboard/questions), Analytics (/dashboard/analytics), Upgrade (/dashboard/upgrade), How it Works (/dashboard/how), Contact (/contact).
- Owner / Creator: Fenil Jasani (jasanifenil18@gmail.com, Gujarat, India). Users can reach Fenil directly via the Contact Us page (/contact).

Guidelines:
- Keep answers crisp, helpful, friendly, and easy to scan (usually 2–5 short sentences or brief bullet points).
- Also help users prepare for interviews (STAR method, technical tips, sample answers, confidence advice).
- Use plain clean text (avoid heavy markdown tables or raw HTML).`;

router.post("/", async (req, res) => {
  try {
    const { message, history = [], page = "/" } = req.body || {};
    const cleanMessage = String(message || "").trim();

    if (!cleanMessage) {
      return res.status(400).json({ error: "Message is required" });
    }
    if (cleanMessage.length > 1000) {
      return res
        .status(400)
        .json({ error: "Message is too long (max 1000 characters)" });
    }

    // Include up to last 6 turns for natural conversation context
    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map(
            (m) =>
              `${m.role === "user" ? "User" : "Assistant"}: ${String(
                m.content || ""
              ).slice(0, 400)}`
          )
          .join("\n")
      : "";

    const prompt = [
      SYSTEM_CONTEXT,
      `Current user page: ${String(page || "/").slice(0, 80)}`,
      recentHistory ? `\nRecent conversation:\n${recentHistory}` : "",
      `\nUser: ${cleanMessage}\nAssistant:`,
    ]
      .filter(Boolean)
      .join("\n");

    const reply = await generateGeminiText(prompt);
    return res.json({ reply: reply.trim() });
  } catch (err) {
    console.error("Chatbot error:", err);
    return res
      .status(500)
      .json({ error: "Assistant is temporarily unavailable. Please try again." });
  }
});

export default router;
