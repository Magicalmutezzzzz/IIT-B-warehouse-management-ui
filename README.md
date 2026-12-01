# Atlas Warehouse Management System

React + TypeScript UI for a 5×5 warehouse management assessment. It is paired with the Django REST API in the separate `warehouse-api` repository/root.

## Submission status

- UI repository: [IIT-B Warehouse Management UI](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-ui).
- API repository: [IIT-B Warehouse Management API](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api); its [setup README](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api/blob/main/README.md) documents local API execution.
- Hosted UI, API, and browser login URLs: **not deployed yet**. Do not submit placeholder URLs.
- Demo usernames are `demo_admin`, `demo_auditor`, and `demo_technician`. Hosted passwords must be unique, disposable, 12–128 character values entered only in the submission form; they are intentionally not recorded here.

## Supported runtime and local run

Node.js 18+ and npm are supported.

```bash
npm install
VITE_API_BASE_URL=http://127.0.0.1:8000 HOST=127.0.0.1 PORT=5173 npm start
```

The backend must first be migrated and seeded with the same `EVAL_*` variables described in its README. API configuration accepts `VITE_API_BASE_URL`, `API_BASE_URL`, or `REACT_APP_API_BASE_URL`; the first available value becomes the browser API address. `HOST` and `PORT` configure the Vite development server.

## Test command

With the API and UI already running, install Chromium and run:

```bash
npx playwright install chromium
UI_BASE_URL=http://127.0.0.1:5173 EVAL_TECHNICIAN_USERNAME=demo_technician EVAL_TECHNICIAN_PASSWORD='your-disposable-local-password' npm test
```

`npm test` is noninteractive and runs Chromium against the existing UI/API—there is no Playwright `webServer`. The full JSON reporter writes to `PLAYWRIGHT_JSON_OUTPUT_FILE`, or `playwright-report/results.json` by default. The candidate-authored test covers technician login, load, map update, pallet inspection, and unload. **Verified locally on 1 December 2026: one Chromium Playwright test passed.**

API regression verification has been run separately with `python manage.py test warehouse -v 2`: 2 tests passed (technician load/unload persistence and API-enforced technician/auditor permission boundaries).

## Features and limits

All roles can view the floor and shuttle. Technicians/admins can load and unload; auditors/admins see the seven-day dashboard; only admins manage technician/auditor access. The UI polls floor/shuttle/dashboard data every four seconds, satisfying the five-second cross-session refresh expectation under normal conditions.

See [DESIGN.md](./DESIGN.md) for workflow/data decisions and [AI_USAGE.md](./AI_USAGE.md) for the actual assisted-development record. Before submission, add the final 40-character commit SHAs and verified deployed HTTPS URLs, and record any limitations honestly.

## Render deployment

`render.yaml` defines a static-site build. Set `VITE_API_BASE_URL` to the verified HTTPS API URL before deploying; it is baked into the production build. Deploy the API first, then set its final static-site URL as the API service's `CORS_ALLOWED_ORIGINS` value and redeploy the API if needed.

