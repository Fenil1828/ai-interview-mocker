import mongoose from "mongoose";

const mockInterviewSchema = new mongoose.Schema(
  {
    jsonMockResp: {
      type: String,
      required: true,
    },
    jobPosition: {
      type: String,
      required: true,
    },
    jobDesc: {
      type: String,
      required: true,
    },
    jobExperience: {
      type: String,
      required: true,
    },
    roundType: {
      type: String,
      default: "Technical",
    },
    difficulty: {
      type: String,
      default: "Intermediate",
    },
    timerSeconds: {
      type: Number,
      default: 90,
    },
    hasResume: {
      type: Boolean,
      default: false,
    },
    resumeFileName: {
      type: String,
    },
    createdBy: {
      type: String,
      required: true,
    },
    createdAt: {
      type: String,
    },
    mockId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
  },
  { timestamps: { createdAt: "createdTimestamp", updatedAt: "updatedTimestamp" } }
);

export const MockInterview = mongoose.model("MockInterview", mockInterviewSchema);
