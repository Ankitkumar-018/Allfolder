import { Schema, model, type InferSchemaType } from "mongoose";

export const ASSET_TYPES = ["slide_audio", "slide_image", "render", "other"] as const;

const assetSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    slideId: { type: Schema.Types.ObjectId, ref: "Slide", default: null },
    type: { type: String, enum: ASSET_TYPES, required: true },
    path: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
    sizeBytes: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type AssetDocument = InferSchemaType<typeof assetSchema>;

export const Asset = model("Asset", assetSchema);
