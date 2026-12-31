import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },
    initials: {
      type: String,
      required: true,
      maxlength: 3,
    },
  },
  { timestamps: true }
);

export const Review = mongoose.model("Review", reviewSchema);
