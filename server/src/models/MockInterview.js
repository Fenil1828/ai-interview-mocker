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
