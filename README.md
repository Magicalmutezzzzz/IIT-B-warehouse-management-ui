# Atlas Warehouse Management System

A responsive warehouse management application built using **React, TypeScript, and Vite**, integrated with a separate **Django REST Framework API**.

Developed as part of the IIT Bombay Full-Stack Software Engineer technical assessment.

## 1. Project Overview

Atlas Warehouse Management System simulates warehouse operations using a 5×5 grid containing 25 locations.

- **A1:** Dedicated pallet transfer point.
- **24 storage locations:** Available for pallet storage.
- Each storage location holds one pallet.
- Pallet loading and unloading operations are processed immediately.
- Warehouse inventory and account information are maintained by the backend.

The application provides role-based access for administrators, auditors, and technicians.

## 2. Live Deployment

| Component | URL |
|---|---|
| Frontend Application | https://iitb-warehouse-management-ui.onrender.com |
| Backend API | https://iit-b-warehouse-management-api.onrender.com |
| API Health Check | https://iit-b-warehouse-management-api.onrender.com/health/ |
| Browser Login | https://iitb-warehouse-management-ui.onrender.com |

### GitHub Repositories

- **Frontend:** [IIT-B Warehouse Management UI](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-ui)
- **Backend:** [IIT-B Warehouse Management API](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api)
- **Backend Setup Instructions:** [API README](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api/blob/main/README.md)

## 3. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- CSS and UI components
- REST API integration
- Playwright

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL for hosted deployment
- SQLite for local evaluation

### Deployment
- Render Static Site
- Render Web Service
- Render PostgreSQL

## 4. User Roles and Permissions

The application supports three user roles.

| Feature | Admin | Auditor | Technician |
|---|:---:|:---:|:---:|
| View warehouse map | ✓ | ✓ | ✓ |
| View pallet details | ✓ | ✓ | ✓ |
| View shuttle status | ✓ | ✓ | ✓ |
| Load pallets | ✓ | ✗ | ✓ |
| Unload pallets | ✓ | ✗ | ✓ |
| View auditor dashboard | ✓ | ✓ | ✗ |
| View occupancy statistics | ✓ | ✓ | ✗ |
| Manage user accounts | ✓ | ✗ | ✗ |
| Assign user roles | ✓ | ✗ | ✗ |

### Admin
- Access all application features.
- Create and manage user accounts.
- Assign auditor and technician roles.
- Set and reset passwords.
- Remove user access.

### Auditor
- Inspect warehouse occupancy and pallet placement.
- View current warehouse statistics.
- Access historical occupancy information.
- Use the application in read-only mode.

### Technician
- Perform pallet loading operations.
- Perform pallet unloading operations.
- Inspect warehouse locations and pallet details.
- Monitor shuttle status.

Access restrictions are enforced through the backend API as well as the frontend interface.

## 5. Application Features

### 5.1 Interactive Warehouse Map

- Complete 5×5 warehouse grid.
- Dedicated transfer point A1.
- Green indicators for free storage locations.
- Red indicators for occupied storage locations.
- Textual indicators to distinguish occupancy states.
- Interactive pallet inspection through occupied locations.

### 5.2 Pallet Loading

Technicians and administrators can load pallets by providing:

- Pallet number.
- Barcode.
- Product/item name.
- Quantity.
- Destination storage location.

The system validates the requested operation and updates the warehouse state after successful loading.

### 5.3 Pallet Unloading

- Select an occupied storage location.
- Initiate the unloading operation.
- Return the pallet to the transfer point A1.
- Remove the pallet from warehouse stock.
- Refresh the warehouse map and inventory information.

### 5.4 Shuttle Monitoring

The shuttle status page displays:

- Shuttle identifier.
- Operational status.
- Battery percentage.

Shuttle information is backed by database-stored values.

### 5.5 Auditor Dashboard

The dashboard provides:

- Current occupied storage count.
- Current free storage count.
- Seven-day occupancy history.
- Historical free-capacity information.
- Warehouse and pallet inspection information.

Reproducible sample history is used for historical reporting. The meaning and interpretation of historical values are documented in [DESIGN.md](./DESIGN.md).

### 5.6 User Administration

Administrators can create users, assign permitted roles, reset passwords, and remove user access.

### 5.7 Cross-Session Updates

The frontend polls warehouse floor, shuttle, and dashboard information every four seconds to reflect changes made by other active sessions under normal network conditions.

## 6. Repository Structure

```text
IIT-B-warehouse-management-ui/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── ...
│
├── tests/
│
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── DESIGN.md
├── README.md
├── evaluation.json
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.ts
├── render.yaml
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

The backend implementation is maintained separately:

[IIT-B Warehouse Management API](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api)

## 7. Local Development Setup

The frontend and backend run as separate applications.

### Prerequisites

- Node.js and npm.
- Python and pip.
- Git.
- SQLite for local evaluation.
- Chromium through Playwright.

### 7.1 Clone the Repositories

Clone the frontend:

```bash
git clone https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-ui.git

cd IIT-B-warehouse-management-ui
```

Clone the backend separately:

```bash
git clone https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api.git
```

### 7.2 Backend Setup

Navigate to the API repository:

```bash
cd IIT-B-warehouse-management-api
```

Create and activate a Python virtual environment:

```bash
python -m venv .venv

source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables described in the API repository's `.env.example` and README.

Run migrations:

```bash
python manage.py migrate --noinput
```

Seed the evaluation data and demo accounts:

```bash
python manage.py seed_demo
```

Start the backend:

```bash
python manage.py runserver 127.0.0.1:8000 --noreload
```

Backend health endpoint:

```text
http://127.0.0.1:8000/health/
```

Refer to the [API README](https://github.com/Magicalmutezzzzz/IIT-B-warehouse-management-api/blob/main/README.md) for complete backend configuration and setup instructions.

### 7.3 Frontend Setup

Navigate to the frontend repository:

```bash
cd IIT-B-warehouse-management-ui
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000 HOST=127.0.0.1 PORT=5173 npm start
```

Open the application:

```text
http://127.0.0.1:5173
```

Ensure the backend is running before accessing the frontend.

## 8. Environment Configuration

### Frontend Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Primary API URL embedded during the Vite build |
| `API_BASE_URL` | Supported API URL fallback |
| `REACT_APP_API_BASE_URL` | Additional supported API URL fallback |
| `HOST` | Development server host |
| `PORT` | Development server port |

The frontend resolves the API address using the configured environment variable precedence in its API configuration.

### Production Frontend Configuration

```env
VITE_API_BASE_URL=https://iit-b-warehouse-management-api.onrender.com
```

Vite embeds this value into the production build. Rebuild and redeploy the frontend whenever this value changes.

### Backend Variables

The backend configuration is maintained in the API repository and includes:

- `DATABASE_URL`
- `SQLITE_PATH`
- `DJANGO_SECRET_KEY`
- `DJANGO_DEBUG`
- `DJANGO_ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`
- `EVAL_ADMIN_USERNAME`
- `EVAL_ADMIN_PASSWORD`
- `EVAL_AUDITOR_USERNAME`
- `EVAL_AUDITOR_PASSWORD`
- `EVAL_TECHNICIAN_USERNAME`
- `EVAL_TECHNICIAN_PASSWORD`

Refer to the backend README for detailed configuration instructions.

Never commit real passwords, database credentials, or secret keys.

## 9. Demo Accounts

The assessment uses the following three hosted demo accounts:

| Role | Username |
|---|---|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Each hosted account uses a separate disposable password.

Hosted passwords are provided through the IIT Bombay assessment submission form and are intentionally excluded from public repositories and documentation.

For local evaluation, the organizer supplies the six `EVAL_*` environment variables. The Playwright tests must use these environment variables rather than hardcoded hosted credentials.

## 10. Playwright End-to-End Testing

The UI repository includes candidate-authored Playwright end-to-end tests.

### Install Chromium

```bash
npx playwright install chromium
```

### Run the test suite

The backend and frontend must already be running.

```bash
UI_BASE_URL=http://127.0.0.1:5173 \
EVAL_TECHNICIAN_USERNAME=demo_technician \
EVAL_TECHNICIAN_PASSWORD='your-disposable-local-password' \
npm test
```

### Testing Configuration

- Chromium is used for browser testing.
- Tests run against the existing UI and API.
- Playwright does not start competing application servers through `webServer`.
- The test command is noninteractive.
- A full JSON reporter is configured.
- `PLAYWRIGHT_JSON_OUTPUT_FILE` controls the JSON report destination.

Default report location:

```text
playwright-report/results.json
```

### Recorded Verification Results

### Verified Test Results

The following tests were executed successfully during local verification on 1 December 2026.

| Test Suite | Execution Result |
|---|---|
| Playwright Chromium End-to-End | 1 test passed |
| Django Warehouse API Regression Tests | 2 tests passed |

**Playwright End-to-End Coverage**

The candidate-authored Playwright test successfully verified the following technician workflow:

1. Technician login.
2. Pallet loading.
3. Warehouse map update.
4. Pallet inspection.
5. Pallet unloading.

The test was executed using Chromium against the running frontend and backend applications.

**Backend Regression Test Coverage**

The Django backend test command was:

```bash
python manage.py test warehouse -v 2
```

Two tests passed, covering:

- Technician pallet loading and unloading persistence.
- API-enforced technician and auditor permission boundaries.

These results represent the tests actually executed during local verification. They do not imply that every possible application workflow or failure scenario has been tested.
## 11. Render Deployment

The application is deployed through separate Render services.

### Frontend Service

- Service type: Render Static Site.
- Build configuration: `render.yaml`.
- API connection: `VITE_API_BASE_URL`.

Configure the frontend environment variable:

```env
VITE_API_BASE_URL=https://iit-b-warehouse-management-api.onrender.com
```

After changing the variable, rebuild and redeploy the frontend.

### Backend Service

- Service type: Render Web Service.
- Framework: Django REST Framework.
- Database: PostgreSQL.
- Deployment configuration: API repository's `render.yaml`.

Configure the backend CORS environment variable with the exact deployed frontend origin:

```env
CORS_ALLOWED_ORIGINS=https://iitb-warehouse-management-ui.onrender.com
```

The backend must also have the correct Django allowed hosts, secret key, database connection, and debug configuration.

### Deployment Health Check

The backend health endpoint is:

https://iit-b-warehouse-management-api.onrender.com/health/

A successful response confirms that the health endpoint is accessible. Authentication and application workflows should be verified separately.

### Hosting Limitations

The application uses free-tier hosting infrastructure. Cold starts may occur after periods of inactivity, depending on provider availability and free-tier policies.

The hosted application uses PostgreSQL for persistent database storage rather than relying on an ephemeral application filesystem.

The assessment does not require paid hosting, physical shuttle hardware, or a custom domain.

## 12. Engineering Decisions and Limitations

The implementation is designed for a synthetic warehouse management assessment rather than a production industrial automation environment.

Key decisions include:

- One pallet per storage location.
- A1 acts as a transient transfer point.
- Loading and unloading operations complete immediately.
- Warehouse state is maintained persistently.
- Backend permissions enforce role restrictions.
- Four-second polling supports cross-session updates.
- Historical occupancy information uses reproducible sample history.
- Physical shuttle integration and movement animation are not implemented because they are outside the assessment requirements.

Detailed architecture, database relationships, validation decisions, permission boundaries, workflow assumptions, and deferred work are documented in [DESIGN.md](./DESIGN.md).

## 13. Project Documentation

The following documents are maintained at the root of this repository:

| Document | Purpose |
|---|---|
| [README.md](./README.md) | Project overview, setup, deployment and testing |
| [DESIGN.md](./DESIGN.md) | Architecture, workflows, assumptions and engineering decisions |
| [AI_USAGE.md](./AI_USAGE.md) | AI-assisted development and verification record |

Backend-specific documentation is maintained in the separate API repository.

## 14. IIT Bombay Assessment Submission

The final submission is made through the Google Form linked in the assessment invitation email.

The required deliverables include:

1. Public frontend GitHub repository URL.
2. Public backend GitHub repository URL.
3. Full 40-character commit SHA for each repository.
4. Hosted frontend HTTPS URL.
5. Hosted backend HTTPS URL.
6. Browser login URL.
7. Three demo usernames and their separate passwords.
8. Playwright execution command.
9. Primary README path: `README.md`.
10. Deployment limitations and known incomplete features.
11. Required submission declaration.

The exact commits identified in the submission form are used for evaluation.

---

**Project:** Atlas Warehouse Management System  
**Assessment:** IIT Bombay – Full-Stack Software Engineer Technical Assessment  
**Frontend:** React + TypeScript  
**Backend:** Django REST Framework  
**Deployment:** Render
