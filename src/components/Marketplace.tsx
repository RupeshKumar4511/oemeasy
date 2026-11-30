"use client";
import { useEffect, useState } from "react";
import { getProductSVG } from "@/lib/art";

import {seedProducts} from "@/lib/products"; // mockdata for development

export type Product = {
  id: string; title: string; mpn: string; brand: string; category: string; condition: string; buyingFormat: string;
  price: number; bids?: number; timeLeft?: string; shipping: string; seller: string; sellerFeedback: string; location: string;
  svgType: string; warranty: string; datasheet: string; specs: Record<string, string>; isDeal: boolean;
};
type Filters = { search: string; category: string; conditions: string[]; buyingFormat: string; brands: string[]; sort: string; dealsOnly: boolean };
type Panel = "productModal" | "sellModal" | "authModal" | "cart" | "watchlist";

const DEFAULT: Filters = { search: "", category: "All", conditions: [], buyingFormat: "All", brands: [], sort: "best", dealsOnly: false };
const CLOSED: Record<Panel, boolean> = { productModal: false, sellModal: false, authModal: false, cart: false, watchlist: false };
const USD_TO_INR = 84;
const COLORS: Record<string, string> = {
        success: 'bg-gray-900 text-white border-emerald-500',
        error: 'bg-red-700 text-white border-red-900',
        info: 'bg-gray-900 text-white border-ebayBlue'
      };
const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** Product illustrations are generated from a fixed set of internal SVG templates (no user input is interpolated). */
const Art = ({ type, category }: { type: string; category: string }) => (
  <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: getProductSVG(type, category) }} />
);

export default function Marketplace({ initial }: { initial: Product[] }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [cart, setCart] = useState<{ productId: string; qty: number }[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>(() => initial.filter((p) => ["6ES7214-1AG40-0XB0", "FLUKE-87-5"].includes(p.mpn)).map((p) => p.id));
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT);
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [open, setOpen] = useState(CLOSED);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [offerMsg, setOfferMsg] = useState<{ amount: number; mpn: string; seller: string } | null>(null);
  const [toasts, setToasts] = useState<{ id: number; message: string; type: string; fading?: boolean }[]>([]);
  const state = { products, cart, watchlist, currency, user, filters };

  const anyOpen = Object.values(open).some(Boolean);
  useEffect(() => { document.body.classList.toggle("overflow-hidden", anyOpen); }, [anyOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(CLOSED); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // ---------- UI utilities ----------
  const showToast = (message: string, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.map((x) => (x.id === id ? { ...x, fading: true } : x))), 3500);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  };
  const setPanel = (k: Panel, v: boolean) => setOpen((o) => ({ ...o, [k]: v }));
  const openModal = (id: Panel) => setPanel(id, true);
  const closeModal = (id: Panel) => setPanel(id, false);
  const openDrawer = (t: "cart" | "watchlist") => setPanel(t, true);
  const closeDrawer = (t: "cart" | "watchlist") => setPanel(t, false);
  const scrollToGrid = () => document.getElementById("marketplaceGridSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const toggleMobileFilters = () => setMobileFilters((v) => !v);

  function formatPrice(usdAmount: number) {
    if (state.currency === 'INR') {
      const inr = Math.round(usdAmount * USD_TO_INR);
      return '₹' + inr.toLocaleString('en-IN');
    }
    return '$' + Number(usdAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const toggleCurrency = () => {
    const next = currency === "USD" ? "INR" : "USD";
    setCurrency(next);
    showToast(`Prices switched to ${next}`, "info");
  };

  // ---------- Filters ----------
  const patch = (f: Partial<Filters>) => setFilters((s) => ({ ...s, ...f }));
  const toggleIn = (k: "conditions" | "brands", v: string) => setFilters((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const handleLiveSearch = (search: string) => patch({ search });
  const handleSearchSubmit = (e: React.FormEvent) => { e.preventDefault(); scrollToGrid(); };
  const clearSearch = () => patch({ search: "" });
  const setCategory = (category: string) => patch({ category, dealsOnly: false });
  const setBuyingFormat = (buyingFormat: string) => patch({ buyingFormat });
  const toggleConditionFilter = (c: string) => toggleIn("conditions", c);
  const toggleBrandFilter = (b: string) => toggleIn("brands", b);
  const setSort = (sort: string) => patch({ sort });
  const applyDailyDeals = () => { patch({ dealsOnly: true }); scrollToGrid(); showToast("Showing Daily Industrial Deals", "info"); };
  const clearDealsFilter = () => patch({ dealsOnly: false });
  const resetAllFilters = (notify = false) => { setFilters(DEFAULT); if (notify) showToast("All filters cleared.", "info"); };

  function getFilteredProducts() {
    const { search, category, conditions, buyingFormat, brands, sort, dealsOnly } = state.filters;
    const q = search.trim().toLowerCase();

    let list = state.products.filter(p => {
      if (category !== 'All' && p.category !== category) return false;
      if (buyingFormat !== 'All' && p.buyingFormat !== buyingFormat) return false;
      if (conditions.length > 0 && !conditions.includes(p.condition)) return false;
      if (brands.length > 0 && !brands.includes(p.brand)) return false;
      if (dealsOnly && !p.isDeal) return false;

      if (q) {
        const hay = `${p.title} ${p.mpn} ${p.brand} ${p.category} ${p.condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }

  // ---------- Cart & watchlist ----------
  const addToCart = (productId: string) => {
    setCart((c) => (c.some((i) => i.productId === productId) ? c.map((i) => (i.productId === productId ? { ...i, qty: i.qty + 1 } : i)) : [...c, { productId, qty: 1 }]));
    const p = products.find((x) => x.id === productId);
    if (p) showToast(`Added "${p.mpn}" to your cart.`, "success");
  };
  const updateCartQty = (productId: string, delta: number) =>
    setCart((c) => c.map((i) => (i.productId === productId ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
  const removeFromCart = (productId: string) => setCart((c) => c.filter((i) => i.productId !== productId));
  const handleCheckout = () => {
    const orderNum = "OEM-" + Math.floor(100000 + Math.random() * 900000);
    setCart([]);
    closeDrawer("cart");
    showToast(`Order ${orderNum} confirmed! GST/Commercial invoice sent to your email.`, "success");
  };
  const toggleWatchlist = (productId: string) => {
    const p = products.find((x) => x.id === productId);
    const has = watchlist.includes(productId);
    setWatchlist((w) => (has ? w.filter((x) => x !== productId) : [...w, productId]));
    if (p) showToast(has ? `Removed "${p.mpn}" from Watchlist.` : `Saved "${p.mpn}" to Watchlist.`, has ? "info" : "success");
  };

  // ---------- Product modal, bids and offers ----------
  const openProductModal = (id: string) => { setActiveProductId(id); setOfferMsg(null); openModal("productModal"); };
  const handlePlaceBid = async (e: React.FormEvent, productId: string) => {
    e.preventDefault();
    const bidVal = parseFloat((document.getElementById("bidAmountInput") as HTMLInputElement).value);
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    if (isNaN(bidVal) || bidVal <= p.price) return showToast("Please enter a bid higher than the current bid.", "error");
    const res = await post(`/api/listings/${productId}/bid`, { amount: bidVal });
    if (!res.ok) return showToast((await res.json()).error, "error");
    setProducts((ps) => ps.map((x) => (x.id === productId ? { ...x, price: bidVal, bids: (x.bids || 0) + 1 } : x)));
    showToast(`Bid placed! You are now leading at ${formatPrice(bidVal)}.`, "success");
  };
  const handleMakeOffer = async (e: React.FormEvent, productId: string) => {
    e.preventDefault();
    const input = document.getElementById("offerAmountInput") as HTMLInputElement;
    const offerVal = parseFloat(input.value);
    const p = products.find((x) => x.id === productId);
    if (!p || !(offerVal > 0)) return;
    const res = await post(`/api/listings/${productId}/offer`, { amount: offerVal });
    if (!res.ok) return showToast((await res.json()).error, "error");
    setOfferMsg({ amount: offerVal, mpn: p.mpn, seller: p.seller });
    input.value = "";
    showToast(`Offer of ${formatPrice(offerVal)} sent to ${p.seller}!`, "success");
  };

  // ---------- Sell & auth ----------
  const openSellModal = () => openModal("sellModal");
  const handleSellSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = (id: string) => (document.getElementById(id) as HTMLInputElement).value.trim();
    const mpn = v("sellMpn").toUpperCase();
    const res = await post("/api/listings", {
      title: v("sellTitle"), mpn, brand: v("sellBrand"), category: v("sellCategory"), condition: v("sellCondition"),
      format: v("sellFormat"), price: parseFloat(v("sellPrice")), specsNote: v("sellSpecs"), seller: user ? user.name.replace(/\s+/g, "_") : "",
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error, "error");
    setProducts((ps) => [data, ...ps]);
    form.reset();
    closeModal("sellModal");
    resetAllFilters(false);
    showToast(`Listing "${mpn}" is now live on oemeasy.com!`, "success");
    scrollToGrid();
  };
  const openAuthModal = (mode: "signin" | "register") => { setAuthMode(mode); openModal("authModal"); };
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = (document.getElementById("authName") as HTMLInputElement).value.trim();
    const email = (document.getElementById("authEmail") as HTMLInputElement).value.trim();
    setUser({ name, email });
    closeModal("authModal");
    showToast(`Welcome to oemeasy.com, ${name}!`, "success");
  };
  const signOutUser = () => { setUser(null); showToast("Signed out successfully.", "info"); };

  // ---------- Derived view data ----------
  const filtered = getFilteredProducts();
  const brands = [...new Set(state.products.map((p) => p.brand))].sort();
  const chips: { label: string; action: () => void }[] = [];
  if (filters.search) chips.push({ label: `Search: "${filters.search}"`, action: clearSearch });
  if (filters.category !== "All") chips.push({ label: filters.category, action: () => setCategory("All") });
  if (filters.buyingFormat !== "All") chips.push({ label: `Format: ${filters.buyingFormat}`, action: () => setBuyingFormat("All") });
  if (filters.dealsOnly) chips.push({ label: "Daily Deals", action: clearDealsFilter });
  filters.conditions.forEach((c) => chips.push({ label: c, action: () => toggleConditionFilter(c) }));
  filters.brands.forEach((b) => chips.push({ label: `Brand: ${b}`, action: () => toggleBrandFilter(b) }));
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + (products.find((p) => p.id === i.productId)?.price ?? 0) * i.qty, 0);
  const activeProduct = products.find((p) => p.id === activeProductId);

  const renderModalBody = (p: Product) => {
    const isWatched = state.watchlist.includes(p.id);
    const specsRows = Object.entries(p.specs || {}).map(([k, v]) => (<tr key={k} className="border-b border-gray-100">
          <td className="py-2 pr-3 text-xs font-semibold text-gray-500 w-2/5">{k}</td>
          <td className="py-2 text-xs font-medium text-gray-900">{v}</td>
        </tr>));

      // Action box depending on Buying Format
      let buyingControls: React.ReactNode = '';
      if (p.buyingFormat === 'Auction') {
        const minNextBid = (p.price + 10).toFixed(2);
        buyingControls = (<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-amber-800 uppercase">Current Bid ({p.bids || 0} bids)</div>
                <div className="text-2xl font-extrabold text-gray-900">{formatPrice(p.price)}</div>
              </div>
              <span className="text-xs font-bold bg-amber-200 text-amber-900 px-2.5 py-1 rounded-full">{p.timeLeft || '2d left'}</span>
            </div>
            <form onSubmit={(e) => { handlePlaceBid(e, p.id); }} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-sm font-bold text-gray-500">$</span>
                <input id="bidAmountInput" type="number" step="0.01" min={minNextBid} defaultValue={minNextBid} required className="w-full pl-7 pr-3 py-2 text-sm font-semibold border border-amber-300 rounded-full bg-white focus:outline-none focus:border-ebayBlue" key={p.price} />
              </div>
              <button type="submit" className="bg-ebayBlue hover:bg-ebayBlueHover text-white font-bold text-sm px-6 py-2 rounded-full transition">
                Place Bid (USD)
              </button>
            </form>
            <p className="text-[11px] text-amber-800">Enter ${minNextBid} USD or more to become the highest bidder.</p>
          </div>);
      } else {
        buyingControls = (<div className="bg-surface border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs text-gray-500 font-medium">Price ({p.buyingFormat})</div>
                <div className="text-2xl font-extrabold text-gray-900">{formatPrice(p.price)}</div>
              </div>
              <span className="text-xs font-semibold text-emerald-700">{p.shipping}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button onClick={(e) => { addToCart(p.id); openDrawer('cart'); closeModal('productModal'); }} className="flex-1 bg-ebayBlue hover:bg-ebayBlueHover text-white font-bold text-sm py-2.5 px-5 rounded-full transition shadow-xs">
                Buy It Now
              </button>
              <button onClick={(e) => { addToCart(p.id); }} className="flex-1 bg-blue-50 hover:bg-blue-100 text-ebayBlue border border-blue-200 font-bold text-sm py-2.5 px-5 rounded-full transition">
                Add to Cart
              </button>
            </div>
          </div>);
      }

      // Make an Offer Box (shown for Make an Offer items)
      const offerSection = p.buyingFormat === 'Make an Offer' ? (<div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2.5">
          <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
            <span>🤝 Make an Offer to {p.seller}</span>
          </div>
          <form onSubmit={(e) => { handleMakeOffer(e, p.id); }} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2.5 text-sm font-bold text-gray-500">$</span>
              <input id="offerAmountInput" type="number" step="0.01" min="1" max={p.price} placeholder={`Your offer in USD (e.g. ${(p.price * 0.9).toFixed(2)})`} required className="w-full pl-7 pr-3 py-2 text-sm border border-emerald-300 rounded-full bg-white focus:outline-none focus:border-emerald-600" />
            </div>
            <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm px-5 py-2 rounded-full transition">
              Send Offer
            </button>
          </form>
          <div id="offerFeedback" className={offerMsg ? "text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-lg p-2.5" : "text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-lg p-2.5 hidden"}>{offerMsg && (<>✅ Your offer of <strong>{formatPrice(offerMsg.amount)}</strong> for <strong>{offerMsg.mpn}</strong> has been sent to <strong>{offerMsg.seller}</strong>. Sellers typically respond within 2 hours.</>)}</div>
        </div>) : '';

      const modalBody = (<div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          <div className="md:col-span-5 space-y-3">
            <div className="rounded-2xl overflow-hidden border border-gray-200">
              <Art type={p.svgType} category={p.category} />
            </div>
            <button onClick={(e) => { toggleWatchlist(p.id); openProductModal(p.id); }} className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border text-sm font-semibold transition ${isWatched ? 'bg-red-50 border-red-200 text-ebayRed' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
              <svg className={`w-4 h-4 ${isWatched ? 'fill-ebayRed' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              <span>{isWatched ? 'Saved in Watchlist' : 'Add to Watchlist'}</span>
            </button>
            <div className="bg-surface rounded-xl p-3.5 border border-gray-200 text-xs space-y-1.5">
              <div className="font-bold text-gray-900">Seller Information</div>
              <div className="flex justify-between"><span className="text-gray-500">Store:</span><span className="font-semibold text-ebayBlue">{p.seller}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Feedback:</span><span className="font-semibold text-emerald-700">{p.sellerFeedback} Positive</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Ships From:</span><span className="font-medium text-gray-800">{p.location}</span></div>
            </div>
          </div>

          
          <div className="md:col-span-7 space-y-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-snug">{p.title}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-xs font-semibold bg-gray-100 text-gray-800 px-2.5 py-1 rounded-md">Brand: {p.brand}</span>
                <span className="text-xs font-semibold bg-blue-50 text-blue-800 px-2.5 py-1 rounded-md">Condition: {p.condition}</span>
              </div>
            </div>

            {buyingControls}
            {offerSection}

            
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-surface px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Technical Specifications &amp; Datasheet</h4>
                <span className="text-[11px] font-semibold text-ebayBlue">Verified OEM Spec</span>
              </div>
              <div className="p-4">
                <table className="w-full text-left border-collapse">
                  <tbody>
                    <tr className="border-b border-gray-100">
                      <td className="py-2 pr-3 text-xs font-semibold text-gray-500 w-2/5">Manufacturer Part #</td>
                      <td className="py-2 text-xs font-mono font-bold text-gray-900">{p.mpn}</td>
                    </tr>
                    <tr className="border-b border-gray-100">
                      <td className="py-2 pr-3 text-xs font-semibold text-gray-500">Warranty</td>
                      <td className="py-2 text-xs font-medium text-gray-900">{p.warranty}</td>
                    </tr>
                    <tr className="border-b border-gray-100">
                      <td className="py-2 pr-3 text-xs font-semibold text-gray-500">Datasheet / Cert</td>
                      <td className="py-2 text-xs font-medium text-gray-900">{p.datasheet}</td>
                    </tr>
                    {specsRows}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>);

      
    return modalBody;
  };

  return <><div className="bg-white border-b border-gray-200 text-xs sm:text-sm">
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-2">
      
      <div className="flex items-center gap-3 sm:gap-5 overflow-hidden">
        <div id="userGreeting" className="flex items-center gap-1 whitespace-nowrap">{user ? (<><span className="text-gray-700 font-semibold">Hi, <span className="text-ebayBlue">{state.user?.name}</span></span>
        <button onClick={(e) => { signOutUser(); }} className="text-gray-400 hover:text-gray-700 underline ml-1 text-xs">(Sign out)</button></>) : (<>
          <span className="text-gray-600 hidden sm:inline">Hi!</span>
          <button onClick={(e) => { openAuthModal('signin'); }} className="text-ebayBlue hover:underline font-medium">Sign in</button>
          <span className="text-gray-400">or</span>
          <button onClick={(e) => { openAuthModal('register'); }} className="text-ebayBlue hover:underline font-medium">register</button>
        </>)}</div>
        <button onClick={(e) => { applyDailyDeals(); }} className="text-gray-700 hover:text-ebayBlue hover:underline hidden md:inline-flex items-center gap-1 font-medium whitespace-nowrap">
          <span>Daily Deals</span>
          <span className="bg-red-100 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">HOT</span>
        </button>
        <button onClick={(e) => { openSellModal(); }} className="text-gray-700 hover:text-ebayBlue hover:underline font-medium whitespace-nowrap hidden sm:inline">
          Sell on oemeasy
        </button>
      </div>

      
      <div className="flex items-center gap-2 sm:gap-4">
        
        <button id="currencyToggleBtn" onClick={(e) => { toggleCurrency(); }} title="Switch Currency (USD / INR)" className="flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 hover:bg-gray-100 text-xs font-semibold text-gray-700 transition">
          <span id="currencyLabel">{currency === 'USD' ? '$ USD' : '₹ INR'}</span>
          <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
        </button>

        
        <button onClick={(e) => { openSellModal(); }} className="sm:hidden bg-blue-50 text-ebayBlue font-semibold px-2.5 py-1 rounded-lg text-xs">
          + Sell
        </button>

        
        <button onClick={(e) => { openDrawer('watchlist'); }} className="relative flex items-center gap-1.5 text-gray-700 hover:text-ebayBlue p-1.5 rounded-lg hover:bg-gray-100 transition" aria-label="Open Watchlist">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="hidden md:inline font-medium">Watchlist</span>
          <span id="watchlistBadge" className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-gray-200 text-gray-700">{watchlist.length}</span>
        </button>

        
        <button onClick={(e) => { openDrawer('cart'); }} className="relative flex items-center gap-1.5 text-gray-700 hover:text-ebayBlue p-1.5 rounded-lg hover:bg-gray-100 transition" aria-label="Open Shopping Cart">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className="hidden md:inline font-medium">Cart</span>
          <span id="cartBadge" className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-ebayRed text-white">{cartCount}</span>
        </button>
      </div>
    </div>
  </div>

  
  <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 lg:gap-5">
        
        <div className="flex items-center justify-between">
          <a href="#" onClick={(e) => { resetAllFilters(); e.preventDefault(); }} className="flex items-baseline gap-0.5 select-none group">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
              <span className="text-ebayRed">o</span><span className="text-ebayBlue">e</span><span className="text-ebayYellow">m</span><span className="text-ebayGreen">e</span><span className="text-ebayRed">a</span><span className="text-ebayBlue">s</span><span className="text-ebayGreen">y</span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-md border border-gray-200 ml-1 group-hover:border-ebayBlue transition">.com</span>
          </a>

          
          <button onClick={(e) => { openSellModal(); }} className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-gray-900 hover:bg-gray-800 px-3 py-2 rounded-full transition">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
            List Item
          </button>
        </div>

        
        <form onSubmit={(e) => { handleSearchSubmit(e); }} className="flex-1 flex flex-col sm:flex-row items-stretch gap-2">
          <div className="flex-1 flex items-center border-2 border-gray-800 rounded-full bg-white overflow-hidden focus-within:ring-2 focus-within:ring-blue-300 focus-within:border-ebayBlue transition">
            
            <div className="pl-3.5 pr-1 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <input id="searchInput" type="text" placeholder="Search by Part Number (MPN), Brand, or Product (e.g. S7-1200, Fluke 87V, MCB)..." className="w-full py-2.5 px-2 text-sm text-gray-900 placeholder-gray-500 focus:outline-none bg-transparent" onChange={(e) => { handleLiveSearch(e.target.value); }} value={filters.search} />
            
            <button id="clearSearchBtn" type="button" onClick={(e) => { clearSearch(); }} className={filters.search ? "px-2 text-gray-400 hover:text-gray-700" : "px-2 text-gray-400 hover:text-gray-700 hidden"} aria-label="Clear search">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            
            <div className="hidden md:block border-l border-gray-300">
              <select id="headerCategorySelect" onChange={(e) => { setCategory(e.target.value); }} className="py-2.5 pl-3 pr-7 text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer" aria-label="Filter by category" value={filters.category}>
                <option value="All">All Categories</option>
                <option value="Electrical Equipment & Supplies">Electrical Equipment & Supplies</option>
                <option value="Industrial Automation & Motion Control">Industrial Automation & Motion Control</option>
                <option value="Test & Measurement">Test & Measurement</option>
              </select>
            </div>
          </div>

          
          <button type="submit" className="bg-ebayBlue hover:bg-ebayBlueHover text-white font-semibold px-7 py-2.5 rounded-full text-sm transition shadow-sm active:scale-[0.99] whitespace-nowrap">
            Search
          </button>
        </form>

        
        <button onClick={(e) => { openSellModal(); }} className="hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold text-gray-800 border border-gray-300 hover:border-gray-900 hover:bg-gray-50 px-4 py-2.5 rounded-full transition whitespace-nowrap">
          <svg className="w-4 h-4 text-ebayBlue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Sell on oemeasy
        </button>
      </div>
    </div>

    
    <nav className="bg-surface border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 text-xs sm:text-sm no-scrollbar">
          <button onClick={(e) => { setCategory('All'); }} data-cat-tab="All" className={filters.category === "All" ? "cat-tab px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition bg-gray-900 text-white" : "cat-tab px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition text-gray-700 hover:bg-gray-200"}>
            All Industrial
          </button>
          <button onClick={(e) => { setCategory('Electrical Equipment & Supplies'); }} data-cat-tab="Electrical Equipment & Supplies" className={filters.category === "Electrical Equipment & Supplies" ? "cat-tab px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition bg-gray-900 text-white" : "cat-tab px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition text-gray-700 hover:bg-gray-200"}>
            ⚡ Electrical Equipment & Supplies
          </button>
          <button onClick={(e) => { setCategory('Industrial Automation & Motion Control'); }} data-cat-tab="Industrial Automation & Motion Control" className={filters.category === "Industrial Automation & Motion Control" ? "cat-tab px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition bg-gray-900 text-white" : "cat-tab px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition text-gray-700 hover:bg-gray-200"}>
            ⚙️ Industrial Automation & Motion Control
          </button>
          <button onClick={(e) => { setCategory('Test & Measurement'); }} data-cat-tab="Test & Measurement" className={filters.category === "Test & Measurement" ? "cat-tab px-3 py-1.5 rounded-full font-semibold whitespace-nowrap transition bg-gray-900 text-white" : "cat-tab px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition text-gray-700 hover:bg-gray-200"}>
            📊 Test & Measurement
          </button>
          <div className="h-4 w-px bg-gray-300 mx-1 hidden sm:block"></div>
          <button onClick={(e) => { setBuyingFormat('Auction'); }} className="px-3 py-1.5 rounded-full font-medium whitespace-nowrap text-amber-800 bg-amber-100 hover:bg-amber-200 transition">
            🔨 Live Auctions
          </button>
          <button onClick={(e) => { setBuyingFormat('Make an Offer'); }} className="px-3 py-1.5 rounded-full font-medium whitespace-nowrap text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition">
            🤝 Make an Offer
          </button>
        </div>
      </div>
    </nav>
  </header>

  
  <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-3">
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-8 shadow-md">
      
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "20px 20px" }}></div>
      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1 text-xs font-semibold text-blue-200 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Verified OEM Parts • Instant MPN Search • Buyer Protection
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Source Industrial Spares &amp; Automation Faster on <span className="text-blue-400">oemeasy.com</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-xl">
            Buy factory-sealed, open-box, and calibrated surplus equipment directly from verified industrial suppliers. Buy It Now, Make an Offer, or Bid on surplus lots.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 mt-4">
            <button onClick={(e) => { setCategory('Electrical Equipment & Supplies'); scrollToGrid(); }} className="bg-white text-slate-900 hover:bg-blue-50 font-semibold text-xs sm:text-sm px-4 py-2 rounded-full transition">
              Shop Electrical
            </button>
            <button onClick={(e) => { setCategory('Industrial Automation & Motion Control'); scrollToGrid(); }} className="bg-ebayBlue hover:bg-ebayBlueHover text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-full transition">
              Shop Automation &amp; PLCs
            </button>
            <button onClick={(e) => { setCategory('Test & Measurement'); scrollToGrid(); }} className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm px-4 py-2 rounded-full transition">
              Shop Test Equipment
            </button>
          </div>
        </div>

        
        <div className="grid grid-cols-3 gap-3 w-full lg:w-auto bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm">
          <div className="text-center px-2">
            <div className="text-lg sm:text-2xl font-extrabold text-white" id="heroTotalListings">{products.length}</div>
            <div className="text-[11px] text-slate-300">Active OEM SKUs</div>
          </div>
          <div className="text-center px-2 border-x border-white/10">
            <div className="text-lg sm:text-2xl font-extrabold text-emerald-400">100%</div>
            <div className="text-[11px] text-slate-300">Money Back Guarantee</div>
          </div>
          <div className="text-center px-2">
            <div className="text-lg sm:text-2xl font-extrabold text-amber-400">24h</div>
            <div className="text-[11px] text-slate-300">Express Dispatch</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  
  <main id="marketplaceGridSection" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5">
    <div className="flex flex-col lg:flex-row gap-6">

      
      <div className="lg:hidden flex items-center justify-between gap-2 bg-surface p-3 rounded-xl border border-gray-200">
        <button onClick={(e) => { toggleMobileFilters(); }} className="flex items-center gap-2 text-sm font-semibold text-gray-800 bg-white border border-gray-300 px-3.5 py-2 rounded-lg shadow-sm">
          <svg className="w-4 h-4 text-ebayBlue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
          <span>Filters</span>
          <span id="mobileFilterCount" className={chips.length > 0 ? "bg-ebayBlue text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full" : "bg-ebayBlue text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full hidden"}>{chips.length}</span>
        </button>
        <div className="flex items-center gap-2">
          <label htmlFor="mobileSortSelect" className="text-xs text-gray-500 font-medium">Sort:</label>
          <select id="mobileSortSelect" onChange={(e) => { setSort(e.target.value); }} className="text-xs font-semibold bg-white border border-gray-300 rounded-lg px-2.5 py-2 focus:outline-none focus:border-ebayBlue" value={filters.sort}>
            <option value="best">Best Match</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      
      <aside id="filterSidebar" className={mobileFilters ? "lg:block w-full lg:w-64 xl:w-72 shrink-0" : "lg:block w-full lg:w-64 xl:w-72 shrink-0 hidden"}>
        <div className="bg-surface border border-gray-200 rounded-2xl p-4 space-y-5 sticky top-36">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wider">Filter Listings</h2>
            <button onClick={(e) => { resetAllFilters(); }} className="text-xs font-semibold text-ebayBlue hover:underline">Reset all</button>
          </div>

          
          <div>
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2.5">Category</h3>
            <div className="space-y-1.5 text-sm" id="sidebarCategoryList">
              <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-white transition">
                <input type="radio" name="sidebarCategory" value="All" onChange={(e) => { setCategory(e.target.value); }} className="text-ebayBlue focus:ring-ebayBlue" checked={filters.category === "All"} />
                <span className="text-gray-800 font-medium">All Categories</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-white transition">
                <input type="radio" name="sidebarCategory" value="Electrical Equipment & Supplies" onChange={(e) => { setCategory(e.target.value); }} className="text-ebayBlue focus:ring-ebayBlue" checked={filters.category === "Electrical Equipment & Supplies"} />
                <span className="text-gray-700 text-xs sm:text-sm leading-snug">Electrical Equipment &amp; Supplies</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-white transition">
                <input type="radio" name="sidebarCategory" value="Industrial Automation & Motion Control" onChange={(e) => { setCategory(e.target.value); }} className="text-ebayBlue focus:ring-ebayBlue" checked={filters.category === "Industrial Automation & Motion Control"} />
                <span className="text-gray-700 text-xs sm:text-sm leading-snug">Industrial Automation &amp; Motion Control</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-white transition">
                <input type="radio" name="sidebarCategory" value="Test & Measurement" onChange={(e) => { setCategory(e.target.value); }} className="text-ebayBlue focus:ring-ebayBlue" checked={filters.category === "Test & Measurement"} />
                <span className="text-gray-700 text-xs sm:text-sm leading-snug">Test &amp; Measurement</span>
              </label>
            </div>
          </div>

          
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2.5">Buying Format</h3>
            <div className="grid grid-cols-2 gap-1.5" id="buyingFormatButtons">
              <button type="button" onClick={(e) => { setBuyingFormat('All'); }} data-format="All" className={filters.buyingFormat === "All" ? "format-btn text-xs font-semibold px-2.5 py-2 rounded-lg border bg-gray-900 text-white border-gray-900 transition" : "format-btn text-xs font-medium px-2.5 py-2 rounded-lg border bg-white text-gray-700 border-gray-300 hover:border-gray-500 transition"}>All Listings</button>
              <button type="button" onClick={(e) => { setBuyingFormat('Buy It Now'); }} data-format="Buy It Now" className={filters.buyingFormat === "Buy It Now" ? "format-btn text-xs font-semibold px-2.5 py-2 rounded-lg border bg-gray-900 text-white border-gray-900 transition" : "format-btn text-xs font-medium px-2.5 py-2 rounded-lg border bg-white text-gray-700 border-gray-300 hover:border-gray-500 transition"}>Buy It Now</button>
              <button type="button" onClick={(e) => { setBuyingFormat('Make an Offer'); }} data-format="Make an Offer" className={filters.buyingFormat === "Make an Offer" ? "format-btn text-xs font-semibold px-2.5 py-2 rounded-lg border bg-gray-900 text-white border-gray-900 transition" : "format-btn text-xs font-medium px-2.5 py-2 rounded-lg border bg-white text-gray-700 border-gray-300 hover:border-gray-500 transition"}>Make an Offer</button>
              <button type="button" onClick={(e) => { setBuyingFormat('Auction'); }} data-format="Auction" className={filters.buyingFormat === "Auction" ? "format-btn text-xs font-semibold px-2.5 py-2 rounded-lg border bg-gray-900 text-white border-gray-900 transition" : "format-btn text-xs font-medium px-2.5 py-2 rounded-lg border bg-white text-gray-700 border-gray-300 hover:border-gray-500 transition"}>Auction</button>
            </div>
          </div>

          
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2.5">Condition</h3>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="New - Factory Sealed" onChange={(e) => { toggleConditionFilter(e.target.value); }} className="condition-checkbox rounded text-ebayBlue focus:ring-ebayBlue" checked={filters.conditions.includes("New - Factory Sealed")} />
                <span className="text-gray-700 text-xs sm:text-sm">New - Factory Sealed</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="New - Open Box" onChange={(e) => { toggleConditionFilter(e.target.value); }} className="condition-checkbox rounded text-ebayBlue focus:ring-ebayBlue" checked={filters.conditions.includes("New - Open Box")} />
                <span className="text-gray-700 text-xs sm:text-sm">New - Open Box</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="Seller Refurbished" onChange={(e) => { toggleConditionFilter(e.target.value); }} className="condition-checkbox rounded text-ebayBlue focus:ring-ebayBlue" checked={filters.conditions.includes("Seller Refurbished")} />
                <span className="text-gray-700 text-xs sm:text-sm">Seller Refurbished</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="Used" onChange={(e) => { toggleConditionFilter(e.target.value); }} className="condition-checkbox rounded text-ebayBlue focus:ring-ebayBlue" checked={filters.conditions.includes("Used")} />
                <span className="text-gray-700 text-xs sm:text-sm">Used</span>
              </label>
            </div>
          </div>

          
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2.5">OEM Brand</h3>
            <div id="brandFilterContainer" className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-sm">{brands.map((brand) => {
        const checked = state.filters.brands.includes(brand) ? 'checked' : '';
        return (<label key={brand} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" value={brand} onChange={(e) => { toggleBrandFilter(brand); }} className="rounded text-ebayBlue focus:ring-ebayBlue" checked={filters.brands.includes(brand)} />
            <span className="text-gray-700 text-xs sm:text-sm">{brand}</span>
          </label>);
      })}</div>
          </div>
        </div>
      </aside>

      
      <div className="flex-1 min-w-0">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200 mb-4">
          <div>
            <h2 id="resultsHeading" className="text-lg font-bold text-gray-900">{filters.dealsOnly ? 'Daily Industrial Deals' : (filters.category === 'All' ? 'All Industrial Listings' : filters.category)}</h2>
            <p id="resultsCount" className="text-xs text-gray-500 mt-0.5">{`Showing ${filtered.length} of ${products.length} verified OEM listings`}</p>
          </div>

          
          <div className="hidden lg:flex items-center gap-2">
            <label htmlFor="desktopSortSelect" className="text-xs font-medium text-gray-600">Sort by:</label>
            <select id="desktopSortSelect" onChange={(e) => { setSort(e.target.value); }} className="text-sm font-medium bg-surface border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:border-ebayBlue cursor-pointer" value={filters.sort}>
              <option value="best">Best Match</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        
        <div id="activeFilterChips" className={chips.length > 0 ? "flex flex-wrap items-center gap-2 mb-4" : "flex flex-wrap items-center gap-2 mb-4 hidden"}>{chips.map((ch) => (<button onClick={ch.action} className="inline-flex items-center gap-1.5 bg-blue-50 text-ebayBlue border border-blue-200 text-xs font-semibold px-3 py-1 rounded-full hover:bg-blue-100 transition" key={ch.label}>
          <span>{ch.label}</span>
          <span className="text-blue-400 hover:text-blue-700 font-bold">&times;</span>
        </button>))}{(<button onClick={(e) => { resetAllFilters(); }} className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline ml-1">Clear all</button>)}</div>

        
        <div id="productGrid" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">{filtered.map((p) => {
        const isWatched = state.watchlist.includes(p.id);
        const formatBadge = p.buyingFormat === 'Auction'
          ? (<span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">🔨 {p.bids || 0} bids • {p.timeLeft || '2d left'}</span>)
          : p.buyingFormat === 'Make an Offer'
            ? (<span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">or Best Offer</span>)
            : (<span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">Buy It Now</span>);

        const condColor = p.condition.startsWith('New')
          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
          : p.condition === 'Seller Refurbished'
            ? 'text-blue-700 bg-blue-50 border-blue-200'
            : 'text-amber-700 bg-amber-50 border-amber-200';

        return (<article key={p.id} className="group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-gray-300 transition flex flex-col">
            
            <div className="relative cursor-pointer" onClick={(e) => { openProductModal(p.id); }}>
              <Art type={p.svgType} category={p.category} />
              {p.isDeal ? (<span className="absolute top-2.5 left-2.5 bg-ebayRed text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">DAILY DEAL</span>) : ''}
              <button type="button" onClick={(e) => { e.stopPropagation(); toggleWatchlist(p.id); }} className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center transition active:scale-95" aria-label="Toggle watchlist">
                <svg className={`w-5 h-5 ${isWatched ? 'text-ebayRed fill-ebayRed' : 'text-gray-500 hover:text-ebayRed'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            
            <div className="p-4 flex-1 flex flex-col">
              
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">MPN: {p.mpn}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${condColor}`}>{p.condition}</span>
              </div>

              
              <h3 onClick={(e) => { openProductModal(p.id); }} className="text-sm font-semibold text-gray-900 group-hover:text-ebayBlue cursor-pointer line-clamp-2 leading-snug mb-2">
                {p.title}
              </h3>

              
              <div className="mt-auto pt-2">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <span className="text-xl font-extrabold text-gray-900">{formatPrice(p.price)}</span>
                  {formatBadge}
                </div>

                
                <div className="mt-2 space-y-1 text-xs text-gray-500">
                  <div className="text-emerald-700 font-semibold flex items-center gap-1">
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                    <span>{p.shipping}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-100">
                    <span className="truncate font-medium text-gray-700">{p.seller}</span>
                    <span className="font-semibold text-gray-600 shrink-0">{p.sellerFeedback} positive</span>
                  </div>
                </div>

                
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={(e) => { openProductModal(p.id); }} className="flex-1 bg-surface hover:bg-gray-200 text-gray-900 font-semibold text-xs py-2.5 px-3 rounded-full border border-gray-300 transition">
                    {p.buyingFormat === 'Auction' ? 'Place Bid' : p.buyingFormat === 'Make an Offer' ? 'Offer / Specs' : 'View Specs'}
                  </button>
                  {p.buyingFormat !== 'Auction' ? (<button onClick={(e) => { addToCart(p.id); }} className="bg-ebayBlue hover:bg-ebayBlueHover text-white font-semibold text-xs py-2.5 px-3.5 rounded-full transition shadow-xs">
                      + Cart
                    </button>) : ''}
                </div>
              </div>
            </div>
          </article>);
      })}</div>

        
        <div id="emptyState" className={filtered.length === 0 ? "text-center py-16 px-4 bg-surface rounded-2xl border border-dashed border-gray-300" : "text-center py-16 px-4 bg-surface rounded-2xl border border-dashed border-gray-300 hidden"}>
          <div className="w-14 h-14 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-200 mb-3">
            <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <h3 className="text-base font-bold text-gray-900">No matching industrial parts found</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">Try searching with a different Manufacturer Part Number (MPN), brand name, or reset your active filters.</p>
          <button onClick={(e) => { resetAllFilters(); }} className="mt-4 bg-ebayBlue hover:bg-ebayBlueHover text-white font-semibold text-sm px-5 py-2.5 rounded-full transition">
            Reset All Filters
          </button>
        </div>
      </div>
    </div>
  </main>

  
  <footer className="bg-surface border-t border-gray-200 mt-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-8 mb-8 border-b border-gray-200">
        <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-gray-200">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-ebayBlue flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">oemeasy Money Back Guarantee</h4>
            <p className="text-xs text-gray-600 mt-0.5">Get the exact MPN &amp; condition you ordered, or your full payment back.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-gray-200">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">Calibrated &amp; Inspected Stock</h4>
            <p className="text-xs text-gray-600 mt-0.5">Test instruments with NIST/ISO calibration options &amp; verified datasheets.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 bg-white p-4 rounded-xl border border-gray-200">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900">Express Industrial Freight</h4>
            <p className="text-xs text-gray-600 mt-0.5">Same-day dispatch available on critical plant-down automation spares.</p>
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-xs sm:text-sm">
        <div>
          <div className="text-xl font-extrabold mb-2">
            <span className="text-ebayRed">o</span><span className="text-ebayBlue">e</span><span className="text-ebayYellow">m</span><span className="text-ebayGreen">e</span><span className="text-ebayRed">a</span><span className="text-ebayBlue">s</span><span className="text-ebayGreen">y</span><span className="text-gray-500 text-xs">.com</span>
          </div>
          <p className="text-gray-600 text-xs leading-relaxed">
            The B2B/B2C industrial marketplace for electrical switchgear, factory automation, motion control, and precision test &amp; measurement equipment.
          </p>
        </div>
        <div>
          <h5 className="font-bold text-gray-900 mb-3">Core Categories</h5>
          <ul className="space-y-2 text-gray-600">
            <li><button onClick={(e) => { setCategory('Electrical Equipment & Supplies'); scrollToGrid(); }} className="hover:text-ebayBlue hover:underline text-left">Electrical Equipment &amp; Supplies</button></li>
            <li><button onClick={(e) => { setCategory('Industrial Automation & Motion Control'); scrollToGrid(); }} className="hover:text-ebayBlue hover:underline text-left">Industrial Automation &amp; Motion Control</button></li>
            <li><button onClick={(e) => { setCategory('Test & Measurement'); scrollToGrid(); }} className="hover:text-ebayBlue hover:underline text-left">Test &amp; Measurement</button></li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-gray-900 mb-3">Sell &amp; Trade</h5>
          <ul className="space-y-2 text-gray-600">
            <li><button onClick={(e) => { openSellModal(); }} className="hover:text-ebayBlue hover:underline">List Surplus Inventory</button></li>
            <li><button onClick={(e) => { setBuyingFormat('Auction'); scrollToGrid(); }} className="hover:text-ebayBlue hover:underline">Live Surplus Auctions</button></li>
            <li><button onClick={(e) => { setBuyingFormat('Make an Offer'); scrollToGrid(); }} className="hover:text-ebayBlue hover:underline">Bulk Make-an-Offer Deals</button></li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-gray-900 mb-3">Support &amp; Trust</h5>
          <ul className="space-y-2 text-gray-600">
            <li><button onClick={(e) => { showToast('Buyer Protection covers 100% of verified orders on oemeasy.com', 'info'); }} className="hover:text-ebayBlue hover:underline">Buyer Protection Policy</button></li>
            <li><button onClick={(e) => { showToast('GST & Commercial Invoices are generated automatically at checkout.', 'info'); }} className="hover:text-ebayBlue hover:underline">GST / Tax Invoicing</button></li>
            <li><button onClick={(e) => { openAuthModal('register'); }} className="hover:text-ebayBlue hover:underline">Create Business Account</button></li>
          </ul>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <p>&copy; 2026 oemeasy.com Industrial Marketplace. All rights reserved.</p>
        <p>Built for Electrical Engineers, Plant Buyers &amp; OEM Distributors.</p>
      </div>
    </div>
  </footer>

  
  <div id="productModal" className={open.productModal ? "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto flex" : "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto hidden"}>
    <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
      
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-surface">
        <div className="flex items-center gap-2 min-w-0">
          <span id="modalCategoryBadge" className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 truncate">{activeProduct?.category}</span>
          <span id="modalMpnBadge" className="text-xs font-mono font-semibold text-gray-600 bg-white border border-gray-200 px-2 py-0.5 rounded-md truncate">{`MPN: ${activeProduct?.mpn ?? ''}`}</span>
        </div>
        <button onClick={(e) => { closeModal('productModal'); }} className="p-1.5 rounded-full hover:bg-gray-200 text-gray-600 transition" aria-label="Close product modal">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      
      <div id="productModalBody" className="p-5 sm:p-6 overflow-y-auto space-y-6">{activeProduct && renderModalBody(activeProduct)}</div>
    </div>
  </div>

  
  <div id="sellModal" className={open.sellModal ? "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto flex" : "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto hidden"}>
    <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-surface">
        <div>
          <h3 className="font-extrabold text-gray-900 text-lg">Sell on oemeasy.com</h3>
          <p className="text-xs text-gray-500">List industrial electrical, automation, or test equipment live</p>
        </div>
        <button onClick={(e) => { closeModal('sellModal'); }} className="p-1.5 rounded-full hover:bg-gray-200 text-gray-600 transition" aria-label="Close sell modal">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <form id="sellForm" onSubmit={(e) => { handleSellSubmit(e); }} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Product Title *</label>
          <input id="sellTitle" type="text" required placeholder="e.g. Siemens SINAMICS V20 1.5kW Inverter Drive" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue focus:ring-2 focus:ring-blue-100" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Manufacturer Part Number (MPN) *</label>
            <input id="sellMpn" type="text" required placeholder="e.g. 6SL3210-5BE21-5UV0" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-ebayBlue focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Brand *</label>
            <input id="sellBrand" type="text" required placeholder="e.g. Siemens, Fluke, ABB" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Category *</label>
            <select id="sellCategory" required className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-ebayBlue">
              <option value="Electrical Equipment & Supplies">Electrical Equipment &amp; Supplies</option>
              <option value="Industrial Automation & Motion Control">Industrial Automation &amp; Motion Control</option>
              <option value="Test & Measurement">Test &amp; Measurement</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Condition *</label>
            <select id="sellCondition" required className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-ebayBlue">
              <option value="New - Factory Sealed">New - Factory Sealed</option>
              <option value="New - Open Box">New - Open Box</option>
              <option value="Seller Refurbished">Seller Refurbished</option>
              <option value="Used">Used</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Buying Format *</label>
            <select id="sellFormat" required className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-ebayBlue">
              <option value="Buy It Now">Buy It Now</option>
              <option value="Make an Offer">Make an Offer</option>
              <option value="Auction">Auction</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Price (USD $) *</label>
            <input id="sellPrice" type="number" min="1" step="0.01" required placeholder="e.g. 245.00" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Key Technical Specs / Notes</label>
          <input id="sellSpecs" type="text" placeholder="e.g. 24V DC, DIN Rail Mount, Includes Calibration Cert" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue focus:ring-2 focus:ring-blue-100" />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button type="button" onClick={(e) => { closeModal('sellModal'); }} className="px-4 py-2.5 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-100 transition">Cancel</button>
          <button type="submit" className="px-6 py-2.5 rounded-full text-sm font-semibold bg-ebayBlue hover:bg-ebayBlueHover text-white shadow-sm transition">
            Publish Listing Live
          </button>
        </div>
      </form>
    </div>
  </div>

  
  <div id="authModal" className={open.authModal ? "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-4 flex" : "fixed inset-0 z-50 items-center justify-center bg-black/60 backdrop-blur-xs p-4 hidden"}>
    <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-surface">
        <h3 id="authModalTitle" className="font-extrabold text-gray-900 text-lg">{authMode === 'register' ? 'Create your oemeasy.com Account' : 'Sign in to oemeasy.com'}</h3>
        <button onClick={(e) => { closeModal('authModal'); }} className="p-1.5 rounded-full hover:bg-gray-200 text-gray-600 transition" aria-label="Close auth modal">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <form onSubmit={(e) => { handleAuthSubmit(e); }} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Business or Personal Name</label>
          <input id="authName" type="text" required placeholder="e.g. Rahul Sharma / Apex Controls" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
          <input id="authEmail" type="email" required placeholder="buyer@company.com" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
          <input type="password" required defaultValue="industrial2026" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-ebayBlue" />
        </div>
        <button type="submit" id="authSubmitBtn" className="w-full bg-ebayBlue hover:bg-ebayBlueHover text-white font-semibold py-2.5 rounded-full text-sm transition">{authMode === 'register' ? 'Create Account' : 'Sign In'}</button>
      </form>
    </div>
  </div>

  
  <div id="cartDrawerOverlay" onClick={(e) => { closeDrawer('cart'); }} className={open.cart ? "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity" : "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity hidden"}></div>
  <aside id="cartDrawer" className={open.cart ? "fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 flex flex-col" : "fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 flex flex-col translate-x-full"}>
    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-surface">
      <div className="flex items-center gap-2">
        <h3 className="font-extrabold text-gray-900 text-base">Shopping Cart</h3>
        <span id="cartDrawerCount" className="text-xs font-bold bg-ebayBlue text-white px-2 py-0.5 rounded-full">{cartCount}</span>
      </div>
      <button onClick={(e) => { closeDrawer('cart'); }} className="p-1.5 rounded-full hover:bg-gray-200 text-gray-600 transition" aria-label="Close cart">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>

    <div id="cartItemsContainer" className="flex-1 overflow-y-auto p-5 space-y-3">{cart.length === 0 ? (<div className="text-center py-14 px-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-surface flex items-center justify-center mb-3">
              <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            </div>
            <h4 className="font-bold text-gray-900">Your cart is empty</h4>
            <p className="text-xs text-gray-500 mt-1">Browse electrical, automation, and test equipment to add items.</p>
          </div>) : state.cart.map((entry) => {
        const p = state.products.find(item => item.id === entry.productId);
        if (!p) return '';
        
        return (<div key={p.id} className="flex gap-3 p-3 bg-surface rounded-xl border border-gray-200">
            <div className="w-16 h-16 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 text-xs font-mono font-bold text-ebayBlue text-center px-1">
              {p.brand}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-gray-900 line-clamp-2 cursor-pointer hover:text-ebayBlue" onClick={(e) => { closeDrawer('cart'); openProductModal(p.id); }}>{p.title}</h4>
              <div className="text-[11px] font-mono text-gray-500 mt-0.5">MPN: {p.mpn}</div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-extrabold text-gray-900">{formatPrice(p.price * entry.qty)}</span>
                <div className="flex items-center gap-1.5">
                  <button onClick={(e) => { updateCartQty(p.id, -1); }} className="w-6 h-6 rounded-md bg-white border border-gray-300 font-bold text-xs hover:bg-gray-100">-</button>
                  <span className="text-xs font-bold w-5 text-center">{entry.qty}</span>
                  <button onClick={(e) => { updateCartQty(p.id, 1); }} className="w-6 h-6 rounded-md bg-white border border-gray-300 font-bold text-xs hover:bg-gray-100">+</button>
                  <button onClick={(e) => { removeFromCart(p.id); }} className="ml-1 text-gray-400 hover:text-ebayRed text-xs font-bold" title="Remove">&times;</button>
                </div>
              </div>
            </div>
          </div>);
      })}</div>

    <div id="cartFooter" className={cart.length > 0 ? "border-t border-gray-200 p-5 bg-surface space-y-3" : "border-t border-gray-200 p-5 bg-surface space-y-3 hidden"}>
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>Shipping</span>
        <span className="font-semibold text-emerald-700">FREE Express</span>
      </div>
      <div className="flex items-center justify-between text-base font-extrabold text-gray-900">
        <span>Subtotal</span>
        <span id="cartSubtotal">{formatPrice(subtotal)}</span>
      </div>
      <button onClick={(e) => { handleCheckout(); }} className="w-full bg-ebayBlue hover:bg-ebayBlueHover text-white font-bold py-3 rounded-full text-sm shadow-sm transition">
        Go to Checkout
      </button>
      <p className="text-[11px] text-center text-gray-500">Protected by oemeasy Money Back Guarantee</p>
    </div>
  </aside>

  
  <div id="watchlistDrawerOverlay" onClick={(e) => { closeDrawer('watchlist'); }} className={open.watchlist ? "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity" : "fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity hidden"}></div>
  <aside id="watchlistDrawer" className={open.watchlist ? "fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 flex flex-col" : "fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 flex flex-col translate-x-full"}>
    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-surface">
      <div className="flex items-center gap-2">
        <h3 className="font-extrabold text-gray-900 text-base">Your Watchlist</h3>
        <span id="watchlistDrawerCount" className="text-xs font-bold bg-gray-900 text-white px-2 py-0.5 rounded-full">{watchlist.length}</span>
      </div>
      <button onClick={(e) => { closeDrawer('watchlist'); }} className="p-1.5 rounded-full hover:bg-gray-200 text-gray-600 transition" aria-label="Close watchlist">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>

    <div id="watchlistItemsContainer" className="flex-1 overflow-y-auto p-5 space-y-3">{watchlist.length === 0 ? (<div className="text-center py-14 px-4">
            <h4 className="font-bold text-gray-900">No watched items yet</h4>
            <p className="text-xs text-gray-500 mt-1">Click the heart icon on any listing to track prices and auctions.</p>
          </div>) : state.watchlist.map((id) => {
        const p = state.products.find(item => item.id === id);
        if (!p) return '';
        return (<div key={p.id} className="p-3 bg-surface rounded-xl border border-gray-200 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-bold text-gray-500">MPN: {p.mpn}</span>
                <h4 onClick={(e) => { closeDrawer('watchlist'); openProductModal(p.id); }} className="text-xs font-bold text-gray-900 hover:text-ebayBlue cursor-pointer line-clamp-2">{p.title}</h4>
              </div>
              <button onClick={(e) => { toggleWatchlist(p.id); }} className="text-gray-400 hover:text-ebayRed font-bold text-base leading-none">&times;</button>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-extrabold text-gray-900">{formatPrice(p.price)}</span>
              <div className="flex gap-1.5">
                <button onClick={(e) => { closeDrawer('watchlist'); openProductModal(p.id); }} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-300 hover:bg-gray-100">View</button>
                {p.buyingFormat !== 'Auction' ? (<button onClick={(e) => { addToCart(p.id); }} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-ebayBlue text-white hover:bg-ebayBlueHover">+ Cart</button>) : ''}
              </div>
            </div>
          </div>);
      })}</div>
  </aside>

  
  <div id="toastContainer" className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] pointer-events-none">{toasts.map((t) => (<div key={t.id} style={{ opacity: t.fading ? 0 : 1 }} className={`pointer-events-auto border-l-4 ${COLORS[t.type] || COLORS.info} px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-all duration-300`}><span>{t.message}</span><button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-white/70 hover:text-white font-bold">&times;</button></div>))}</div></>;
}