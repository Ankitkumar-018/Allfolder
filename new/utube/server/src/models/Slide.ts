import { Schema, model, type InferSchemaType } from "mongoose";

export const VISUAL_TYPES = ["title", "content", "comparison", "closing"] as const;

const timelineActionSchema = new Schema(
  {
    time: { type: Number, required: true },
    type: {
      type: String,
      enum: ["cursor", "highlight", "zoom", "emphasis", "fade"],
      required: true,
    },
    target: { type: String, required: true },
  },
  { _id: false },
);

const statSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
    tone: { type: String, enum: ["positive", "negative", "neutral"], default: "neutral" },
  },
  { _id: false },
);

const slideSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    slideNumber: { type: Number, required: true },

    kicker: { type: String, default: "" },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    bullets: [{ type: String }],
    stats: [statSchema],
    logoQuery: { type: String, default: "" },
    visualType: { type: String, enum: VISUAL_TYPES, default: "content" },
    layout: { type: String, default: "default" },

    narration: { type: String, required: true },
    scriptStart: { type: Number, default: 0 },
    scriptEnd: { type: Number, default: 0 },

    animations: [timelineActionSchema],

    audioPath: { type: String, default: null },
    audioDuration: { type: Number, default: null },

    status: {
      type: String,
      enum: ["pending", "slide_ready", "voice_ready", "failed"],
      default: "pending",
    },
    version: { type: Number, default: 1 },
  },
  { timestamps: true },
);

slideSchema.index({ projectId: 1, slideNumber: 1 }, { unique: true });

export type SlideDocument = InferSchemaType<typeof slideSchema>;

export const Slide = model("Slide", slideSchema);
