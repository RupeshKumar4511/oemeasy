import { Schema, model, models } from "mongoose";

export const CATEGORIES = ["Electrical Equipment & Supplies", "Industrial Automation & Motion Control", "Test & Measurement"] as const;
export const CONDITIONS = ["New - Factory Sealed", "New - Open Box", "Seller Refurbished", "Used"] as const;
export const FORMATS = ["Buy It Now", "Make an Offer", "Auction"] as const;

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    mpn: { type: String, required: true, uppercase: true, trim: true, index: true },
    brand: { type: String, required: true, trim: true, index: true },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    condition: { type: String, enum: CONDITIONS, required: true },
    format: { type: String, enum: FORMATS, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    bids: { type: Number, default: 0 },
    endsAt: Date,
    svgType: { type: String, default: "plc" },
    shipping: String, seller: String, feedback: String, location: String, warranty: String, datasheet: String,
    specs: { type: Map, of: String },
    isDeal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type L = {
  _id: { toString(): string }; title: string; mpn: string; brand: string; category: string; condition: string; format: string;
  price: number; bids: number; endsAt?: Date; shipping?: string; seller?: string; feedback?: string; location?: string;
  svgType?: string; warranty?: string; datasheet?: string; specs?: Record<string, string>; isDeal?: boolean;
};

export const Listing = models.Listing || model("Listing", schema);
