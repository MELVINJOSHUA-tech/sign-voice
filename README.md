# Sign Voice

A React + TypeScript accessibility app with Supabase authentication and private activity, browser-side MediaPipe hand landmark detection, and a FastAPI/scikit-learn recognition service.

## Run the web app

1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` and add a Supabase project URL and anon key.
3. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).
4. Run `npm install`, then `npm run dev`.
5. In Supabase Auth settings, configure the local redirect URL (`http://localhost:5173/**`) and your preferred email-confirmation behavior.

Without Supabase credentials the public site and the sign library remain usable, but authentication and private data intentionally show setup guidance rather than using fake accounts or analytics.

## Publish with GitHub Pages

The `main` branch deploys automatically to GitHub Pages. Add these repository Actions variables under **Settings → Secrets and variables → Actions → Variables** before the first deployment:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (the browser-safe publishable/anon key, never a service-role or secret key)
- `VITE_RECOGNITION_API_URL` (optional until the recognition API is deployed; use its public HTTPS base URL)

After enabling Pages with **GitHub Actions** as the build source, add `https://melvinjoshua-tech.github.io/sign-voice/**` to the Supabase Auth redirect URL allow list. The frontend is served from the `/sign-voice/` path.

## Run the recognition API

1. Use Python 3.10–3.12 and install `backend/requirements.txt`.
2. Set `SIGN_VOICE_MODEL_PATH` to a trusted, trained scikit-learn classifier artifact. The model must accept a single row of 63 values (21 hand landmarks × x/y/z) and implement `predict_proba`.
3. Set `SIGN_VOICE_ALLOWED_ORIGINS` to the frontend origin(s) when deploying, such as `https://melvinjoshua-tech.github.io`.
4. Run `uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000`.
5. Set `VITE_RECOGNITION_API_URL` to that service URL in `.env.local` for development, or as a GitHub Actions variable for Pages deployments.

The model file is not included because no trained model was supplied. The API reports `model_unavailable` from `/health` and returns HTTP 503 from `/predict` until a compatible model is configured. No recognition results are fabricated. The browser needs camera access (HTTPS in production, or localhost in development); MediaPipe's hand-landmarker task and WASM are loaded from their public CDN.

To deploy the recognition service on Render, deploy this repository using [`render.yaml`](render.yaml). After deploying, set `VITE_RECOGNITION_API_URL` in the GitHub Actions variables and redeploy the Pages site.

## Privacy and data

- Camera video is processed locally by MediaPipe and never uploaded or recorded.
- Only flattened hand-landmark coordinates are sent to the recognition API.
- Supabase Row Level Security restricts profiles, recognition sessions, and history to their owner.
- The sign library is read-only for application clients.
