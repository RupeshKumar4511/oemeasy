# oemeasy

Next.js 14 (App Router) + TypeScript + Tailwind + MongoDB (Mongoose). UI ported 1:1 from `oemeasy_com_industrial_marketplace.html`.

    cp .env.example .env.local   # set MONGODB_URI
    npm install
    npm run seed                 # loads the 12 reference listings
    npm run dev

- `src/app/page.tsx` loads listings from MongoDB on the server and hands them to the client `Marketplace` component.
- `src/components/Marketplace.tsx` holds the page (filters, cards, product modal, sell/sign-in modals, cart and watchlist drawers, toasts, USD/INR).
- Bids (`/api/listings/[id]/bid`), offers (`/offer`) and new listings (`POST /api/listings`) are persisted in MongoDB.
