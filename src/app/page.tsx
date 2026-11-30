import Marketplace from "@/components/Marketplace";
import { db } from "@/lib/db";
import { toProduct } from "@/lib/product";
import { L, Listing } from "@/models/Listing";
export const dynamic = "force-dynamic";

export default async function Home() {
  await db();
  const listings = await Listing.find().sort({ createdAt: 1 }).lean<L[]>();
  return <Marketplace initial={listings.map(toProduct)} />;
  
}
