# Branding Bee Pvt. Ltd. — React + TypeScript + Vite Website

Built with the same modern **React + TypeScript (`.tsx`/`.ts`) + Vite + Tailwind CSS + Lucide** stack used by Lovable—100% owned by Branding Bee with **$0/month** hosting.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Project Structure

- `src/data/siteData.ts` — Edit clients, services, portfolio projects, gallery items, static Content Assets, WhatsApp number, and social links.
- `src/types/site.ts` — TypeScript interfaces for all site content.
- `src/services/cmsApi.ts` — Ready-to-use Himalaya Engine (Payload CMS) API client for `Content Assets` and `Contact Us` inquiries.
- `src/App.tsx` — Full responsive website UI (Home, Services, Our Work, Gallery, Content Assets, Contact Us — no "Start a Project" buttons).
- `public/content-assets/` — Drop downloadable festival graphics here when running in static mode.
- `.env.example` — Copy to `.env` and set `VITE_CMS_API_URL=https://api.brandingbee.org` once your Himalaya Engine tenant is live.

## Production Build & Free Hosting

```bash
npm run build
```

Push this folder to GitHub and connect it to **Vercel** or **Netlify** (both auto-detect Vite with build command `npm run build` and output directory `dist`), then attach `brandingbee.org` with free HTTPS.
