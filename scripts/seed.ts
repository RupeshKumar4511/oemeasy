import { readFileSync } from "node:fs";
import { db } from "../src/lib/db";
import { Listing } from "../src/models/Listing";

(async () => {
  const mongoose = await db();
  const rows = JSON.parse(readFileSync("data/seed.json", "utf8")) as (Record<string, unknown> & { endsInHours?: number })[];
  await Listing.deleteMany({});
  await Listing.insertMany(rows.map(({ endsInHours, ...r }) => ({ ...r, endsAt: endsInHours ? new Date(Date.now() + endsInHours * 36e5) : undefined })));
  console.log(`Seeded ${rows.length} listings`);
  await mongoose.disconnect();
})();
