import mongoose from "mongoose";

const userAnswerSchema = new mongoose.Schema(
  {
    mockIdRef: {
      type: String,
      required: true,
      index: true,
    },
    question: {
      type: String,
      required: true,
    },
    correctAns: {
      type: String,
    },
    userAns: {
      type: String,
    },
    feedback: {
      type: String,
    },
    rating: {
      type: String,
    },
    userEmail: {
      type: String,
    },
    speechMetrics: {
      wordCount: { type: Number },
      durationSec: { type: Number },
      wpm: { type: Number },
      fillerCount: { type: Number },
      fillerWords: [
        {
          word: { type: String },
          count: { type: Number },
        },
      ],
      paceLabel: { type: String },
      clarityScore: { type: Number },
    },
    createdAt: {
      type: String,
    },
  },
  { timestamps: { createdAt: "createdTimestamp", updatedAt: "updatedTimestamp" } }
);

export const UserAnswer = mongoose.model("UserAnswer", userAnswerSchema);
