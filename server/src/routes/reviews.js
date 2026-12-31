import express from "express";
import { Review } from "../models/Review.js";

const router = express.Router();

function computeInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

router.get("/", async (_req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.json(reviews);
  } catch (err) {
    console.error("Fetch reviews error:", err);
    return res.status(500).json({ error: "Failed to load reviews" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, role, quote, rating } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanRole = String(role || "").trim();
    const cleanQuote = String(quote || "").trim();
    const numRating = Math.min(5, Math.max(1, Number(rating) || 5));

    if (cleanName.length < 2) {
      return res.status(400).json({ error: "Please enter your name" });
    }
    if (cleanRole.length < 2) {
      return res.status(400).json({ error: "Please enter your role" });
    }
    if (cleanQuote.length < 10) {
      return res
        .status(400)
        .json({ error: "Review must be at least 10 characters" });
    }
    if (cleanQuote.length > 400) {
      return res
        .status(400)
        .json({ error: "Review must be under 400 characters" });
    }

    const created = await Review.create({
      name: cleanName.slice(0, 60),
      role: cleanRole.slice(0, 60),
      quote: cleanQuote.slice(0, 400),
      rating: numRating,
      initials: computeInitials(cleanName),
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error("Create review error:", err);
    return res.status(500).json({ error: "Failed to submit review" });
  }
});

export default router;
