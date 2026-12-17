import { Schema, model, type InferSchemaType } from "mongoose";

export const RENDER_STATUSES = ["queued", "rendering", "completed", "failed"] as const;

const renderJobSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    status: { type: String, enum: RENDER_STATUSES, default: "queued" },
    progress: { type: Number, default: 0 },
    stage: { type: String, default: "queued" },
    outputPath: { type: String, default: null },
    resolution: { type: String, default: "1920x1080" },
    fps: { type: Number, default: 30 },
    error: { type: String, default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type RenderJobDocument = InferSchemaType<typeof renderJobSchema>;

export const RenderJob = model("RenderJob", renderJobSchema);
