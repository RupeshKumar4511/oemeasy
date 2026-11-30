import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Listing } from "@/models/Listing";
import { Offer } from "@/models/Offer";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const amount = Number((await req.json()).amount);
  if (!isValidObjectId(params.id) || !(amount > 0)) return NextResponse.json({ error: "Invalid offer." }, { status: 400 });
  await db();
  const l = await Listing.findOne({ _id: params.id, format: "Make an Offer" }).lean<{ price: number }>();
  if (!l) return NextResponse.json({ error: "This listing does not accept offers." }, { status: 404 });
  if (amount > l.price) return NextResponse.json({ error: "Offer is above the asking price. Use Buy It Now instead." }, { status: 400 });
  await Offer.create({ listing: params.id, amount });
  return NextResponse.json({ ok: true }, { status: 201 });
}
