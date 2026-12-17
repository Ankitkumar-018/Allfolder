import { Schema, model, type InferSchemaType } from "mongoose";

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

const timelineEntrySchema = new Schema(
  {
    slide: { type: Number, required: true },
    slideId: { type: Schema.Types.ObjectId, ref: "Slide", required: true },
    duration: { type: Number, required: true },
    audio: { type: String, required: true },
    actions: [timelineActionSchema],
    nextSlide: { type: Number, default: null },
  },
  { _id: false },
);

const timelineSchema = new Schema(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
      index: true,
    },
    entries: [timelineEntrySchema],
    totalDuration: { type: Number, required: true },
  },
  { timestamps: true },
);

export type TimelineDocument = InferSchemaType<typeof timelineSchema>;

export const Timeline = model("Timeline", timelineSchema);
