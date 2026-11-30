import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Listing } from "@/models/Listing";

const MIN_INCREMENT = 10;

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const amount = Number((await req.json()).amount);
  if (!isValidObjectId(params.id) || !Number.isFinite(amount)) return NextResponse.json({ error: "Invalid bid." }, { status: 400 });
  await db();
  // One atomic update: the bid only lands if the auction is live and the amount beats the current price.
  const updated = await Listing.findOneAndUpdate(
    { _id: params.id, format: "Auction", endsAt: { $gt: new Date() }, price: { $lte: amount - MIN_INCREMENT } },
    { $set: { price: amount }, $inc: { bids: 1 } },
    { new: true }
  ).lean();
  if (!updated) return NextResponse.json({ error: `Bid at least $${MIN_INCREMENT} above the current bid, on a live auction.` }, { status: 409 });
  return NextResponse.json({ price: amount });
}
