import mongoose, { Schema, type Model } from "mongoose";
import type { Course } from "../types";

export interface CourseRecord extends Course {
  sourceStatus: "sample" | "verified";
  lastVerifiedAt?: Date;
}

const courseSchema = new Schema<CourseRecord>(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    provider: { type: String, required: true, trim: true },
    track: {
      type: String,
      enum: ["web", "android", "data-ai", "cybersecurity", "cloud-devops", "design", "cross-platform"],
      required: true,
      index: true,
    },
    subGroup: { type: String, required: true },
    level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], required: true },
    format: { type: String, enum: ["Video", "Interactive", "Text", "Bootcamp", "Project-based"], required: true },
    skills: { type: [String], required: true },
    prerequisites: { type: [String], default: [] },
    durationHours: { type: Number, required: true, min: 0 },
    priceUSD: { type: Number, required: true, min: 0 },
    rating: { type: Number, required: true, min: 0, max: 5 },
    ratingCount: { type: Number, required: true, min: 0 },
    language: { type: String, required: true },
    hasCertificate: { type: Boolean, required: true },
    projectsCount: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    outcomes: { type: [String], default: [] },
    careerTags: { type: [String], default: [] },
    url: {
      type: String,
      required: true,
      validate: {
        validator: (value: string) => {
          try {
            const url = new URL(value);
            return url.protocol === "https:" || url.protocol === "http:";
          } catch {
            return false;
          }
        },
        message: "Course URL must be a valid HTTP(S) URL.",
      },
    },
    updatedYear: { type: Number, required: true, min: 1990 },
    sourceStatus: { type: String, enum: ["sample", "verified"], default: "sample", required: true },
    lastVerifiedAt: { type: Date },
  },
  { timestamps: true, collection: "courses", id: false }
);

courseSchema.index({ provider: 1, track: 1 });

export const CourseModel =
  (mongoose.models.Course as Model<CourseRecord> | undefined) ??
  mongoose.model<CourseRecord>("Course", courseSchema);
