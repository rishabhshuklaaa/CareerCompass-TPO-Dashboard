# Career Compass — TPO Management Panel

A local, decision-support workspace for placement officers. The React client talks only to the Express API. The API owns authentication, demo data, eligibility checks, scoring, persistence, and all Groq requests.

## Chosen structure

The project is split into `client/` and `server/` because the browser and server have different security and runtime responsibilities. In the client, pages compose reusable UI from `components/`, call the API through `services/api.js`, and keep session state in `context/`. In the server, `controllers/` defines REST routes, `middleware/` protects private routes, `services/` contains replaceable data/auth/AI adapters and business logic, and `data/` seeds the local demo. The JSON demo store is a replaceable adapter; it is not an assumed Career Compass production database. No existing Career Compass files or backend assumptions are used.

## Requirements

- Windows 10/11 and Node.js 20 or newer
- npm
- Groq API key for real AI calls (optional for mock mode)

## Local setup (PowerShell)

```powershell
cd C:\CareerCompass-TPO-Dashboard\CareerCompass-TPO
npm install
npm install --prefix server
npm install --prefix client
Copy-Item server\.env.example server\.env
notepad server\.env
```

Set `DEMO_TPO_EMAIL` and `DEMO_TPO_PASSWORD` to local demo login values. For Groq mode, set `GROQ_API_KEY` in `server/.env`. The key stays on the server and must never be put in client variables or committed. Keep `AI_MODE=groq` for Groq or explicitly set `AI_MODE=mock` for deterministic rules-based analysis and matching. Mock results carry a Mock / Demo label. If Groq is unavailable, AI requests return a useful error; they do not silently become mock results. You can explicitly choose Mock Mode from the top bar for an AI request.

Run the backend and frontend together:

```powershell
npm run dev
```

Or run separately in two PowerShell terminals:

```powershell
npm run dev --prefix server
```

```powershell
npm run dev --prefix client
```

Open <http://127.0.0.1:5173>. API health check: <http://127.0.0.1:5000/api/health>. The health response reports AI mode, configured model, and whether a key is present; it never returns the key. Login uses the values you configured in `server/.env`. There is no public signup.

## Features

- Dashboard KPIs, department readiness and career interest charts, attention list, recent activity, and active opportunities.
- Student search, department/year/readiness filters, name/readiness sorting, pagination, CSV export, and detailed profiles.
- Company create, view, edit, delete, search, and associated jobs. Job openings support create/edit, status changes, JD analysis, and matching.
- JD extraction through Groq Chat Completions or deterministic mock extraction. Extracted fields are editable and must be reviewed before saving.
- Batch student matching with bounded batch size/concurrency, stable IDs, partial-result persistence, a failed-record retry action, eligibility rules, score explanations, complete category lists, filters, pagination, bulk shortlisting, and profile details.
- Reports are calculated from the shared local demo records and saved matching runs.
- Companies, jobs, shortlists, and match runs persist in `server/data/demo-store.json` (ignored by Git).

## Matching logic

Eligibility runs in backend code, independently of the AI. Explicit department and CGPA failures block `Ready`. Missing data and free-text conditions that cannot be safely checked are marked `Unknown / Needs Verification`; they cannot be treated as confirmed passes. A missing required experience duration remains unverified for human review.

The final score is computed on the server, not copied from a model generated percentage:

`required skill coverage × 40% + preferred skill coverage × 10% + career alignment × 15% + project relevance × 15% + experience relevance × 10% + job readiness × 10%`

Every dimension is normalized to 0–100. `Ready` requires a score of at least 75 and passed explicit eligibility checks. `Partially Ready` requires at least 40 and no failed explicit check. Remaining evaluated students are `Not Ready`. Thus a mandatory failure always blocks Ready. These weights and thresholds live in `server/src/services/scoring_service.js` and can be tuned for institutional policy. The score is job-fit decision support, not a hiring prediction or decision.

The Groq prompt treats job and profile content as untrusted data, excludes protected attributes, and requests evidence snippets. The server validates the output shape and filters evidence against profile data. AI output still needs TPO review. Groq's [supported model catalog](https://console.groq.com/docs/models) currently lists `openai/gpt-oss-120b`; account-level access depends on your key. Use the authenticated connection check below to verify the key and model against your account. No key is included in this project.

## Environment variables

See `server/.env.example`. `GROQ_API_KEY` is server-only. `AI_MODE` accepts `groq` or `mock`. `GROQ_MODEL` is configured once. `MATCH_BATCH_SIZE` and `MATCH_CONCURRENCY` bound matching work. `DATA_FILE` can point the local demo store at a different path. The in-memory signed-cookie demo session is for local development and resets when the backend restarts; it is not production authentication. Replace the auth adapter and session storage before production use.

## API surface

- Public: `GET /api/health`, `POST /api/auth/login`, `POST /api/auth/logout`
- Authenticated: `GET /api/auth/me`, `/api/students`, `/api/companies`, `/api/jobs`, `/api/shortlists`, `/api/analytics/dashboard`, `/api/analytics/reports`
- Authenticated and rate-limited: `POST /api/ai/test-connection`, `POST /api/ai/analyze-jd`, `POST /api/ai/match-students`, `POST /api/ai/match-students/:jobId/retry`, `GET /api/ai/matching-results/:jobId[/:studentId]`

## Verification

After dependency installation, the client production build can be checked with:

```powershell
npm run build
```

With the server running, health can be checked without exposing credentials:

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
```

Use `AI_MODE=mock` to exercise JD analysis and matching without an external key. Use the UI for login, CRUD, shortlist persistence, and analytics. To verify the key and model availability for your account, configure `.env`, keep `AI_MODE=groq`, sign in, then call:

```powershell
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$credentials = @{ email = 'YOUR_DEMO_TPO_EMAIL'; password = 'YOUR_DEMO_TPO_PASSWORD' } | ConvertTo-Json
Invoke-RestMethod http://127.0.0.1:5000/api/auth/login -Method Post -WebSession $session -ContentType 'application/json' -Body $credentials
Invoke-RestMethod http://127.0.0.1:5000/api/ai/test-connection -Method Post -WebSession $session
```

The response contains only provider, configured model, and connection status. An absent key, invalid credential, or unavailable model is returned as an explicit error. Never claim a live Groq response unless that request completed successfully.

## Limitations

- Student and employer records are realistic demo data, not connected to the Career Compass source of truth. Student records are seeded once into a local demo store and are not intended as a permanent duplicate student database.
- Demo authentication has one environment-configured TPO account, a process-local session registry, and an eight-hour HttpOnly cookie. It is not suitable for deployment.
- Placement state is not populated in the sample profiles, so the demo placement percentage is 0% until real placement records are integrated.
- Groq operation and the availability of the configured default model cannot be confirmed without the user's local API credentials and network access.
- No deployment, external account setup, or production Career Compass integration is included.
