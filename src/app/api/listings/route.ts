import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toProduct } from "@/lib/product";
import { buildQuery } from "@/lib/query";
import { L, Listing } from "@/models/Listing";

const SVG: Record<string, string> = {
  "Electrical Equipment & Supplies": "mcb",
  "Industrial Automation & Motion Control": "plc",
  "Test & Measurement": "multimeter",
};

export async function GET(req: NextRequest) {
  await db();
  const { q, order } = buildQuery(Object.fromEntries(req.nextUrl.searchParams));
  return NextResponse.json((await Listing.find(q).sort(order).limit(200).lean<L[]>()).map(toProduct));
}

export async function POST(req: NextRequest) {
  await db();
  try {
    const b = await req.json();
    const note = String(b.specsNote || "").trim() || "Standard OEM Industrial Grade";
    const doc = await Listing.create({
      title: b.title, mpn: b.mpn, brand: b.brand, category: b.category, condition: b.condition, format: b.format, price: b.price,
      svgType: SVG[b.category] ?? "plc", shipping: "Free Standard Shipping", seller: b.seller || "Verified_OEM_Seller", feedback: "100%",
      location: "New Seller Listing", warranty: "90-Day oemeasy Seller Warranty", datasheet: note,
      specs: { Notes: note, "Listing Type": b.format },
      endsAt: b.format === "Auction" ? new Date(Date.now() + 3 * 864e5) : undefined,
    });
    return NextResponse.json(toProduct(doc.toObject({ flattenMaps: true })), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
