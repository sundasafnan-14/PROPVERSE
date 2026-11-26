# PROPVERSE Homepage

Dreamy pastel real-estate marketplace homepage prototype for Pakistan.

## Run locally
1. Install Node.js (18+ recommended).
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vite.

## Included interactions
- Buy / Rent / Invest tabs.
- City, property type and budget filters.
- Property cards filtered from a centralized demo dataset.
- Favourite properties persisted in localStorage.
- AI-style local demo finder (not connected to a live AI API).
- Investment gross rental yield calculator.
- Responsive mobile navigation.
- Newsletter form demo and toast feedback.

## Important
All listings, prices, photos and market information are sample/demo content. This is a frontend prototype only; authentication, backend, legal verification, payments and real messaging are not connected.

## Multi-page version
Pages (HashRouter, works on any static host): `/` Home, `/buy`, `/rent`, `/property/:id`, `/sell`, `/invest`, `/explore`, `/favourites`, `/about`.
New: URL-based filters and sorting, property detail with EMI calculator, Sell form (new listings are saved in localStorage and appear in Buy/Rent), invest projection calculator, city comparison, demo sign-in, validated contact forms, scroll-reveal and page-transition animations.
Run `npm install` again (new dependency: react-router-dom).

## Login / Signup / Google
- Email signup + login work in the browser (accounts and SHA-256 password hashes are in localStorage). This is a **frontend demo**: for production use a real backend (Firebase Auth, Supabase, Auth0...).
- Real Google sign-in: create an OAuth Client ID (Web) in Google Cloud Console, add `http://localhost:5173` under Authorized JavaScript origins, then create `.env` with `VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com` and restart `npm run dev`. Without it, the Google button runs in demo mode.
- Also new: `/auth`, `/dashboard` (needs login), `/compare` (use the ⇄ button on any card).
