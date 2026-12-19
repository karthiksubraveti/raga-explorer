# SwaraSangam — Carnatic Raga Explorer & Film Song Index

A 100% static, zero-backend React + TypeScript + Tailwind CSS web app for exploring:
- **All 72 Melakartha Ragas** organized by the 12 Chakras (`M1` Shuddha Madhyama & `M2` Prati Madhyama)
- **Derived Janya Ragas** (Audava, Shadava, Vakra, Bhashanga) linked to their parent Melakarthas
- **Interactive Raga Identifier**: Click keys on a 13-key Piano Keyboard (with configurable Shruti/Sa) or pick from the 16 Carnatic Swarasthanas (`S`, `R1-R3`, `G1-G3`, `M1-M2`, `P`, `D1-D3`, `N1-N3`) with Web Audio tone preview
- **Tamil & Telugu Movie Song Catalog**: Tagged by raga with YouTube links, plus browser-saved custom song tagging, YouTube URL pinning, and JSON export/import

## Local Development

```bash
npm install
npm run dev
```

## Free Deployment Options ($0/month)

Because SwaraSangam is a pure static Vite build (`dist/`), you can host it completely free with global CDN:

### 1. Vercel (Fastest)
```bash
npx vercel --prod
```
Or push to GitHub and import the repo in [vercel.com](https://vercel.com) (framework preset: **Vite**, output directory: `dist`).

### 2. Cloudflare Pages (Unlimited bandwidth on free tier)
1. Push to GitHub.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Build command: `npm run build` · Build output directory: `dist`.

### 3. GitHub Pages
1. Run `npm run build`.
2. Deploy the `dist/` folder via `gh-pages` or GitHub Actions (`vite.config.ts` already sets `base: './'`).
