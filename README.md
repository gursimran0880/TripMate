# ✈️ TripMate

A travel planning web app for phones and computers: AI itineraries on a map, weather for your trip dates, hotels, a photo diary sorted by trip, and similar-trip ideas.

**New here?** [How TripMate works inside (PDF)](docs/TripMate-Architecture-Guide.pdf) explains the whole project with pictures and flowcharts, for people with no technical knowledge.

Based on [travelAI](https://github.com/KanavBansal1/travelAI) by Kanav Bansal.

**AI Planner** (`/planner`): enter where you start, where you go, the date, days and budget. The plan holds the best way to get there, hotel suggestions, and each day's route and weather. Fares, times and hotel prices in it are AI estimates.

**Map Explorer** (`/map`): attractions, restaurants, hotels or petrol pumps around a place, up to 100 at a time, with filters for budget, distance and type. Mapbox has no prices, so the budget filter uses AI estimates. Pages that need a place start with your location, or Delhi if location is off.

## What each trip has

| Tab | What it does |
|-----|--------------|
| Plan & map | The AI itinerary beside numbered stops on a map, per day, with a link to Google Maps directions |
| Weather | One card per trip day: forecast up to 14 days ahead, recorded weather for past days, and last year's weather on the same date for days further ahead (Open-Meteo, no key) |
| Hotels | Real hotels near the destination, with links to live prices for the trip dates and to reviews. Pick one as your stay |
| Photos | This trip's photos by day, with notes |
| Checklist & budget | Packing list and expenses in the trip's own currency |
| Similar | AI ideas for destinations like this one |

**Photo Diary** (`/photos`): choose many photos at once. Each goes to the trip whose dates include the day it was taken; the rest stay in Unsorted. Photos are resized in the browser, and location data is removed before upload.

**On phones:** open the site, then use the browser's *Install app* or *Add to Home Screen*. This needs the deployed (https) site.

**Upgrading an existing TravelAI database:** run `supabase/schema.sql` again. It adds only what is missing.

| Layer    | Tech |
|----------|------|
| Frontend | React 19 + Vite, Tailwind CSS v4, React Router 7, Axios, Framer Motion, Zustand, react-hot-toast, mapbox-gl |
| Backend  | Node.js 22+, Express 5, zod validation, helmet, rate limiting |
| Data/Auth| Supabase (Postgres + Auth, with Google OAuth optional) |
| APIs     | Gemini (`@google/genai`), OpenWeather (free tier), Open-Meteo (no key, non-commercial use), Mapbox (Geocoding, Search Box, Directions), open.er-api.com (currency, no key) |

---

## 📁 Folder structure

```
tripmate/
├── vercel.json                 # deploys the website and the API together on Vercel
├── render.yaml                 # optional: backend on Render instead
├── supabase/
│   ├── schema.sql              # tables, trigger, Row Level Security
│   └── seed.sql                # optional dummy data
├── backend/
│   ├── .env.example
│   └── src/
│       ├── server.js           # Express app: middleware, routes, errors
│       ├── config/             # env vars, Supabase + Gemini clients
│       ├── middleware/         # requireAuth (JWT), validate (zod), errorHandler
│       ├── routes/             # index.js (all endpoints) + schemas.js (validation rules)
│       ├── controllers/        # request handlers (thin)
│       ├── services/           # Gemini, OpenWeather, Mapbox, hotels, currency, prompts
│       ├── data/sampleData.js  # dummy hotels + itinerary (demo mode)
│       └── utils/              # AppError, fetch helper
└── frontend/
    ├── .env.example
    ├── vercel.json             # SPA rewrites, used only when the frontend is deployed alone
    └── src/
        ├── main.jsx / App.jsx  # router, lazy-loaded pages, toasts
        ├── index.css           # Tailwind v4 theme + card / button utilities
        ├── icons/              # TripMate's own icon set: paths.js (drawings), index.jsx (components)
        ├── lib/                # supabase client, formatters
        ├── services/           # axios API layer (one file per feature)
        ├── store/              # Zustand: authStore, uiStore
        ├── hooks/              # useAsync, useDebounce, useSpeech (voice)
        ├── routes/             # ProtectedRoute, GuestRoute
        ├── layouts/            # AppLayout (sidebar, phone top bar), AuthLayout
        ├── components/         # Navbar, Sidebar, WeatherCard, ChatMessage, ItineraryCard,
        │                       # RouteCard, HotelCard, Loader, Footer, MapView, ...
        ├── pages/              # Home, Login, Signup, Dashboard, Planner, Chatbot, MapExplorer,
        │                       # Hotels, Weather, SavedTrips, TravelTools, Profile, ...
        └── data/sample.js      # destinations, travel styles, default checklist
```

---

## 🔑 Step 0: Get your free API keys

| Key | Where | Notes |
|-----|-------|-------|
| Gemini | https://aistudio.google.com/apikey | Free tier is enough for development |
| Supabase URL + anon + service_role | supabase.com → New project → *Project Settings → API* | Free tier |
| Mapbox token | https://account.mapbox.com/access-tokens | Default public token (`pk.…`) works for both frontend and backend |
| OpenWeather | https://home.openweathermap.org/api_keys | New keys can take ~1–2 hours to activate |

> **No keys yet?** The app still boots. Signing in needs Supabase, so set that up first. Without the other keys, hotels, itineraries and similar trips use sample data, and the rest show a "not configured" message.

---

## 1️⃣ Frontend setup

```bash
cd frontend
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:5173
```

`frontend/.env`
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_MAPBOX_KEY=pk.eyJ...
VITE_OPENWEATHER_KEY=          # not used; weather goes through the backend (see below)
VITE_API_URL=http://localhost:5000/api
```

**How Tailwind is set up (v4):** there is no `tailwind.config.js`. The `@tailwindcss/vite` plugin is registered in `vite.config.js`, and `src/index.css` starts with `@import 'tailwindcss'`. Colors and fonts are defined in an `@theme { … }` block. The theme is Ocean Depths: `ocean-100` (#D7F9EE), `ocean-400` (#36D9C6), `ocean-600` (#0D7F7B) and `ocean-900` (#062A4A), with steps in between. Reusable classes like `card`, `btn-primary` and `input` are declared with `@utility`.

**How the frontend works:**
- `services/api.js` is one axios instance. A request interceptor attaches the Supabase JWT (`Authorization: Bearer …`) to every call, and a response interceptor turns errors into readable messages for toasts.
- `store/authStore.js` (Zustand) holds the user and session, and exposes `signIn`, `signUp`, `signInWithGoogle` and `signOut`.
- `routes/ProtectedRoute.jsx` sends logged-out users to `/login` and remembers where they were going.
- `hooks/useAsync.js` wraps any async call with `loading`/`error` state and shows a toast on failure. Every page uses it.

## 2️⃣ Backend setup

```bash
cd backend
npm install
cp .env.example .env      # fill in values
npm run dev               # http://localhost:5000  (auto-restarts on change)
curl localhost:5000/health
```

`backend/.env`
```
PORT=5000
TRUST_PROXY=0
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
OPENWEATHER_API_KEY=
MAPBOX_TOKEN=
```

**Architecture:** `route → validate (zod) → controller → service → external API / Supabase`.
- Express 5 forwards errors thrown in `async` handlers automatically, so controllers just `throw new AppError('msg', 404)` and `middleware/errorHandler.js` formats the JSON response.
- `routes/schemas.js` holds every validation rule. Bad input returns `400 { error, details: [{ field, message }] }`.
- `helmet`, CORS restricted to `CLIENT_URL`, and a rate limit of 300 requests per 15 minutes per signed-in user (1,000 per IP).
- `npm test` runs the backend tests.

## 3️⃣ Supabase setup

1. Create a project at supabase.com.
2. Open **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. This creates:

| Table | Purpose | Key columns |
|-------|---------|-------------|
| `users` | Profile (1:1 with `auth.users`) | `full_name`, `avatar_url`, `home_currency`, `travel_style` |
| `chats` | One row per chat message | `conversation_id`, `role` (`user`/`assistant`), `content` |
| `itineraries` | AI plans | `destination`, `days`, `budget`, `travel_style`, `plan` (jsonb) |
| `saved_places` | Bookmarks / favorites | `name`, `category`, `lat`, `lng` |
| `trips` | Dated trips | `start_date`, `end_date`, `status`, `checklist` (jsonb), `expenses` (jsonb) |

| `trip_photos` | Photo diary | `trip_id` (empty = unsorted), `taken_at`, `caption` |

   It also creates the private `trip-photos` storage bucket. A trigger (`on_auth_user_created`) creates the `users` row automatically on signup. Row Level Security is enabled on every table, so a user can only access their own rows.
3. **Authentication → URL Configuration:** set **Site URL** to `http://localhost:5173` and add `http://localhost:5173/**` to the redirect URLs.
4. *(Optional)* Sign up in the app, then run [`supabase/seed.sql`](supabase/seed.sql) to fill your account with sample trips, bookmarks and a chat.

## 4️⃣ Authentication

- **Email/password:** `supabase.auth.signUp` and `signInWithPassword` in `authStore.js`. If "Confirm email" is on (the Supabase default), users get a confirmation email before they can log in. For quick local testing you can turn it off under *Authentication → Providers → Email*.
- **Google (optional):** create an OAuth client in Google Cloud Console with the redirect URI `https://<project>.supabase.co/auth/v1/callback`, then paste the client ID and secret into *Supabase → Authentication → Providers → Google*. The "Continue with Google" button then works with no code changes.
- **JWT/session:** supabase-js stores the session and refreshes the token. The backend's `requireAuth` middleware verifies each request with `supabase.auth.getUser(token)` and sets `req.user`.
- **Logout:** `signOut()` clears the session, and protected routes redirect to `/login`.

## 5️⃣ AI chatbot (Gemini)

- `backend/src/services/prompts.js` holds the **system prompt**: a smart travel guide that is budget-conscious, always gives a cheaper alternative, includes safety tips, orders places geographically, and keeps answers short in markdown.
- `POST /api/chat` loads the last 20 messages of the conversation, sends them to Gemini as context, saves both messages to `chats`, and returns the reply.
- The UI has a floating bubble on computers (`FloatingChat`), a Chat tab on phones, and a full ChatGPT-style page with conversation history (`/chat`). Both use the same `ChatWindow` component.
- **Voice assistant:** the 🎤 button uses the browser's free Web Speech API for speech-to-text, and the 🔊 icon on a reply reads it aloud. This works best in Chrome and Edge.
- **When Gemini is busy:** if the main model fails or takes over 10 seconds, the backup models in `services/geminiRetry.js` start too, and the first answer is used.
- **Itineraries:** `POST /api/itineraries/generate` uses `responseMimeType: 'application/json'` so Gemini returns structured JSON (days → activities, food, transport, costs, budget breakdown, safety and packing tips). That JSON is rendered by `ItineraryDetail`.

## 6️⃣ Weather (OpenWeather)

- `GET /api/weather?city=Paris` or `?lat=..&lon=..` calls the **current weather** and **5-day / 3-hour forecast** endpoints in parallel. The backend groups the forecast by day into min/max temperature, humidity, wind, and rain chance (`pop`).
- The OpenWeather key stays on the **backend**, so it is never exposed in the browser. That is why `VITE_OPENWEATHER_KEY` is unused.
- **Dynamic backgrounds:** `WEATHER_THEMES` in `WeatherCard.jsx` maps conditions (Clear, Rain, Snow…) to gradients, and the Weather page tints itself to match.

## 7️⃣ Maps & routes (Mapbox)

- `MapView.jsx` is a reusable mapbox-gl map (light style) with colored markers, popups, route lines, a zoom control and live GPS (`GeolocateControl`).
- **Map Explorer:** search a destination and toggle Attractions, Restaurants and Hotels (Mapbox Search Box category API). Then plan a route from your location, a search result, or a point clicked on the map, by driving, walking or cycling.
- `GET /api/map/directions` requests `alternatives=true`. The **fastest** route is flagged, and alternatives are listed as `RouteCard`s with time and distance. Selecting one highlights it on the map, and the **navigation panel** steps through turn-by-turn instructions.
- **Hotels page:** real hotels near the destination come from Mapbox. Mapbox has no prices or ratings, so each hotel links to Booking.com for live prices and to Google Maps for reviews.

## Extra features included

| Feature | Where |
|---------|-------|
| Voice assistant | Chat mic and read-aloud (`hooks/useSpeech.js`) |
| AI travel tips | `GET /api/ai/tips` → `TravelTips` (Weather, Itinerary, Tools pages) |
| AI recommendation engine | `GET /api/ai/recommendations` uses your bookmarks and travel style (Dashboard) |
| Expense calculator | Per trip (saved to DB) and on the Tools page (saved in localStorage) |
| Currency converter | `GET /api/currency/convert` (free, no key, cached for 1 hour) |
| Travel checklist | Per trip with a default packing list, plus on the Tools page |
| Bookmark destinations | Map Explorer and Hotels → `saved_places` |

---

## 📡 API reference (base: `/api`)

🔒 = requires `Authorization: Bearer <supabase access token>`

| Method | Path | Description |
|--------|------|-------------|
| GET 🔒 | `/auth/me` | Current user + profile |
| PUT 🔒 | `/auth/profile` | Update `full_name`, `avatar_url`, `home_currency`, `travel_style` |
| POST 🔒 | `/chat` | `{ message, conversationId? }` → `{ reply, conversationId }` |
| GET 🔒 | `/chat/conversations` | Recent conversations |
| GET/DELETE 🔒 | `/chat/:conversationId` | Messages / delete conversation |
| POST 🔒 | `/itineraries/generate` | `{ destination, days, budget, currency, travelStyle, travelers, interests? }` → `{ plan }` |
| POST 🔒 | `/itineraries` | Save `{ ...input, plan }` |
| GET 🔒 | `/itineraries`, `/itineraries/:id` | List / one |
| DELETE 🔒 | `/itineraries/:id` | Delete |
| GET 🔒 | `/weather?city=` or `?lat=&lon=` | `{ current, forecast[5] }` |
| GET 🔒 | `/map/geocode?q=` | Place search |
| GET 🔒 | `/map/places?lng=&lat=&category=hotels\|restaurants\|attractions` | Nearby POIs |
| GET 🔒 | `/map/directions?fromLng=&fromLat=&toLng=&toLat=&profile=` | Routes with alternatives |
| GET 🔒 | `/hotels?destination=` or `?lat=&lng=` | Hotel suggestions |
| GET 🔒 | `/ai/tips?destination=` | AI tips |
| GET 🔒 | `/ai/recommendations` | AI destination ideas |
| GET 🔒 | `/currency/convert?from=USD&to=INR&amount=100` | Conversion |
| GET/POST 🔒 | `/trips` | List (`?status=`) / create |
| PATCH/DELETE 🔒 | `/trips/:id` | Update (incl. checklist, expenses) / delete |
| GET 🔒 | `/trips/:id/map`, `/center`, `/hotels`, `/similar` | Data for a trip's tabs |
| GET/POST 🔒 | `/photos` | List (`?trip_id=`) / record uploaded photos |
| POST 🔒 | `/photos/uploads`, `/photos/auto-sort`, `/photos/move`, `/photos/delete` | Upload links, sort by date, move, delete |
| PATCH 🔒 | `/photos/:id` | Update the note |
| GET/POST 🔒 | `/places` | Bookmarks list (`?category=`) / create |
| PATCH/DELETE 🔒 | `/places/:id` | Update / delete |

---

## 8️⃣ Deployment (Vercel)

The website and the API deploy together as one Vercel project, on one address. The root `vercel.json` sends `/api` to `backend/` and everything else to `frontend/`. It uses [Vercel Services](https://vercel.com/docs/services), which is in beta and works on the free plan.

1. Vercel → **Add New → Project** → import this repo. Keep **Root Directory** as the top folder of the repo.
2. **Environment Variables:** paste the contents of your `backend/.env` and `frontend/.env`. The local-only values (`PORT`, `TRUST_PROXY`, `CLIENT_URL`, `VITE_API_URL`) can stay in or be left out; Vercel ignores them.
3. **Deploy**, then open `https://your-app.vercel.app/health`. It should say `"status":"ok"`.
4. Supabase → **Authentication → URL Configuration**: set **Site URL** to your Vercel URL and add `https://your-app.vercel.app/**` to the redirect URLs. Keep `http://localhost:5173/**` so local login still works. Google login needs no other change.
5. In the Mapbox account, optionally restrict your public token to your Vercel domain.

Every merge to `main` deploys again by itself. `VITE_` values are built into the site, so redeploy after changing one.

> Request limits are counted per running copy of the API, so on Vercel they are approximate.

### Alternative: API on Render
`render.yaml` can still run the backend on its own (Render → **New → Blueprint**, with `CLIENT_URL` set to your site's address). For that, import the repo in Vercel with **Root Directory** `frontend` and set `VITE_API_URL=https://your-api.onrender.com/api`. Free Render instances sleep when idle, so the first request can take about 30 to 50 seconds.

---

## 🔐 Security notes
- `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY` and `OPENWEATHER_API_KEY` exist **only** on the backend. Never prefix them with `VITE_`.
- The backend filters every query by `req.user.id`, and RLS adds a second layer of protection.
- `.env` files are git-ignored.

## 🧩 Scaling ideas
- Stream Gemini replies (`generateContentStream`) for token-by-token chat.
- Add Redis caching for weather and POI responses.
- Show hotel prices in the app through a booking API.
- Open-Meteo's free service is for non-commercial use; buy a plan or switch provider before charging users.
