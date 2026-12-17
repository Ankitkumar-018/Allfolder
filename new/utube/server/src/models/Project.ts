import { Schema, model, type InferSchemaType } from "mongoose";

export const PROJECT_STATUSES = [
  "draft",
  "analyzing_script",
  "creating_slide_plan",
  "generating_slides",
  "generating_voice",
  "building_timeline",
  "rendering",
  "completed",
  "failed",
] as const;

export const LANGUAGES = ["english", "hindi", "hinglish"] as const;
export type Language = (typeof LANGUAGES)[number];

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    originalScript: { type: String, default: "" },
    enhancedScript: { type: String, default: null },
    language: { type: String, enum: LANGUAGES, default: "hinglish" },
    style: { type: String, default: "youtube" },
    voice: { type: String, default: "default" },
    status: { type: String, enum: PROJECT_STATUSES, default: "draft" },
    scriptAnalysis: { type: Schema.Types.Mixed, default: null },
    slides: [{ type: Schema.Types.ObjectId, ref: "Slide" }],
    timeline: { type: Schema.Types.ObjectId, ref: "Timeline" },
  },
  { timestamps: true },
);

export type ProjectDocument = InferSchemaType<typeof projectSchema>;

export const Project = model("Project", projectSchema);
