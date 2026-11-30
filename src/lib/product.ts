import { timeLeft } from "./format";
import type { L } from "@/models/Listing";

/** Maps a Listing document to the shape the marketplace UI renders. */
export function toProduct(l: L) {
  return {
    id: l._id.toString(), title: l.title, mpn: l.mpn, brand: l.brand, category: l.category, condition: l.condition,
    buyingFormat: l.format, price: l.price, bids: l.bids, timeLeft: l.format === "Auction" ? timeLeft(l.endsAt) : undefined,
    shipping: l.shipping ?? "", seller: l.seller ?? "", sellerFeedback: l.feedback ?? "", location: l.location ?? "",
    svgType: l.svgType ?? "plc", warranty: l.warranty ?? "", datasheet: l.datasheet ?? "", specs: l.specs ?? {}, isDeal: !!l.isDeal,
  };
}
