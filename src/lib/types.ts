export type Category =
  | "Electrical Equipment & Supplies"
  | "Industrial Automation & Motion Control"
  | "Test & Measurement";

export type BuyingFormat = "Buy It Now" | "Make an Offer" | "Auction";

export type Condition =
  | "New - Factory Sealed"
  | "New - Open Box"
  | "Seller Refurbished"
  | "Used";

export interface Product {
  id: number;
  title: string;
  mpn: string;
  brand: string;
  category: Category;
  condition: Condition;
  buyingFormat: BuyingFormat;
  price: number; // USD; for auctions this is the current bid
  bids?: number;
  timeLeft?: string;
  shipping: string;
  seller: string;
  sellerFeedback: string;
  location: string;
  svgType: string;
  warranty: string;
  datasheet: string;
  specs: Record<string, string>;
  isDeal: boolean;
}

export interface CartLine {
  productId: number;
  qty: number;
}

export interface User {
  name: string;
  email: string;
}

export const CATEGORIES: { value: Category; short: string; blurb: string }[] = [
  { value: "Electrical Equipment & Supplies", short: "Electrical", blurb: "Breakers, contactors, power supplies" },
  { value: "Industrial Automation & Motion Control", short: "Automation", blurb: "PLCs, drives, sensors, servos" },
  { value: "Test & Measurement", short: "Test & Measurement", blurb: "Meters, scopes, imagers, calibrators" },
];

export const CONDITIONS: Condition[] = [
  "New - Factory Sealed",
  "New - Open Box",
  "Seller Refurbished",
  "Used",
];

export const FORMATS: ("All" | BuyingFormat)[] = ["All", "Buy It Now", "Make an Offer", "Auction"];
