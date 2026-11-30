export type Params = Record<string, string | string[] | undefined>;

const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
const many = (v?: string | string[]) => (v === undefined ? [] : (Array.isArray(v) ? v : v.split(",")).filter(Boolean));

/** Turns URL search params into a Mongo filter + sort. Shared by the page and the API. */
export function buildQuery(p: Params) {
  const q: Record<string, unknown> = {};
  if (one(p.category)) q.category = one(p.category);
  if (one(p.format)) q.format = one(p.format);
  if (many(p.condition).length) q.condition = { $in: many(p.condition) };
  if (many(p.brand).length) q.brand = { $in: many(p.brand) };
  if (one(p.deals) === "1") q.isDeal = true;
  const s = one(p.q)?.trim();
  if (s) {
    const re = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    q.$or = [{ title: re }, { mpn: re }, { brand: re }];
  }
  const sort = one(p.sort);
  const order: Record<string, 1 | -1> = sort === "price-asc" ? { price: 1 } : sort === "price-desc" ? { price: -1 } : { isDeal: -1, createdAt: -1 };
  return { q, order };
}
