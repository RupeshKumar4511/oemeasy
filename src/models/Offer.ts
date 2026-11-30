import { Schema, model, models } from "mongoose";

const schema = new Schema(
  { listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true }, amount: { type: Number, required: true, min: 0 } },
  { timestamps: true }
);
export const Offer = models.Offer || model("Offer", schema);
