# Zeb Hazaragi (زیب هزارگی)

Demo online shop for Hazara cultural clothing and handicrafts. Sample work by RASA Software & AI Solutions.
Products and prices are for display only; no real payment is taken.

Stack: Next.js 15 (App Router), React 19, TypeScript, Tailwind 3, framer-motion. Languages: Dari, Pashto, English (RTL aware). Day and night themes.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

Plan: 1) base and identity (done) 2) products and data (done) 3) 3D garment rail 4) cart and orders 5) special effects 6) admin panel 7) polish and launch.

## Data
The catalogue lives in Supabase (`categories`, `products`, public read-only via row level security).
Copy `.env.example` to `.env.local` and fill the two values. Without them the site uses the bundled copy in `src/data/products.json`.
`scripts/schema.sql` recreates the tables and the sample data.
Product pictures are original illustrations until real photos are added: set `image_url` (and `image_credit`) on a product row and the photo is shown instead.
