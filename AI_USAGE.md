# AI Usage and Verification

## 1. AI Assistance Declaration

AI assistance was used during the development of the Atlas Warehouse Management System assessment.

AI tools supported the following activities:

- Understanding and interpreting the assessment requirements.
- Planning the frontend and backend architecture.
- Implementation scaffolding and code generation.
- React and TypeScript development.
- Django REST Framework implementation.
- Database modelling and persistence decisions.
- Authentication and role-based access control.
- Warehouse loading and unloading workflows.
- API integration and error handling.
- Playwright test design.
- Documentation drafting and refinement.
- Debugging and deployment configuration.

The candidate remains responsible for the complete submitted application, including AI-assisted code, implementation decisions, testing, documentation, and deployment.

AI-generated suggestions and code were reviewed against the assessment requirements and the actual application implementation.

## 2. Development and Review Approach

The application was developed as two separate repositories:

- Frontend: React, TypeScript, and Vite.
- Backend: Python, Django, and Django REST Framework.

AI assistance was used to support development across both repositories while maintaining the required separation between frontend presentation and backend business logic.

Particular attention was given to the assessment's explicit requirements:

- Persistent warehouse and account state.
- Backend-enforced role-based permissions.
- Correct pallet loading and unloading behaviour.
- One-pallet-per-storage-location constraints.
- Seven-day warehouse occupancy reporting.
- Cross-session warehouse updates.
- Reproducible local evaluation.
- Candidate-authored Playwright testing.
- Public repository and hosted application delivery.

## 3. Verification Activities

The following verification activities were performed during development.

### Backend Verification

The Django backend was checked through:

- Database migration execution.
- Demo data and account seeding.
- Django system checks.
- Backend warehouse workflow tests.
- Authorization boundary tests.

The recorded backend regression test command was:

```bash
python manage.py test warehouse -v 2
```

Recorded result:

- 2 backend tests passed.
- Technician loading and unloading persistence was tested.
- Technician and auditor permission boundaries were tested.

### Frontend Verification

The frontend TypeScript application was built to check compilation and identify implementation errors.

The production frontend was also deployed through Render.

### Deployment Verification

The frontend and backend were published through separate Render services.

Deployment information:

- Frontend: https://iitb-warehouse-management-ui.onrender.com
- Backend: https://iit-b-warehouse-management-api.onrender.com
- Backend health endpoint: https://iit-b-warehouse-management-api.onrender.com/health/

The backend health endpoint returned HTTP 200 during deployment verification.

The frontend API base URL and backend CORS configuration were reviewed during deployment troubleshooting.

A double-slash API request path was identified from backend logs and corrected through frontend API URL configuration.

## 4. Playwright Testing

Playwright was used for candidate-authored end-to-end browser testing of the warehouse management application.

The test suite uses Chromium and executes against the already-running frontend and backend applications.

### Test Workflow

The executed Playwright test covered:

1. Technician authentication.
2. Pallet loading.
3. Warehouse map updates.
4. Pallet inspection.
5. Pallet unloading.

### Test Configuration

The Playwright configuration includes:

- Chromium browser execution.
- A noninteractive test command.
- A full JSON reporter.
- Support for `PLAYWRIGHT_JSON_OUTPUT_FILE`.
- No competing application servers started through Playwright's `webServer` configuration.

### Actual Execution Results

The Playwright test was successfully executed locally on **1 December 2026**.

| Test Suite | Result |
|---|---|
| Playwright Chromium End-to-End | 1 test passed |
| Django Warehouse API Regression Tests | 2 tests passed |

The Playwright test successfully completed the technician login, loading, warehouse map update, pallet inspection, and unloading workflow.

The Django regression tests verified technician loading/unloading persistence and backend-enforced technician/auditor permission boundaries.

These results reflect the actual recorded local test execution. They should not be interpreted as proof that every possible application feature, role, or failure scenario has been tested.

## 5. Concrete Code Review and Corrections

The following implementation and review considerations were addressed during development:

### Backend Authorization

Permissions are enforced by Django REST Framework rather than relying exclusively on hidden or disabled frontend controls.

### Persistent Application State

Warehouse inventory and account state are maintained through the backend database rather than browser-only simulation.

### Demo Credentials

Evaluation credentials are supplied through environment variables.

Hosted demo passwords are not committed to public repositories or documentation.

### Playwright Configuration

The test configuration was designed to:

- Use Chromium.
- Produce a full JSON report.
- Respect `PLAYWRIGHT_JSON_OUTPUT_FILE`.
- Run noninteractively.
- Avoid starting duplicate application servers.

### Deployment Configuration

Frontend and backend deployment settings were reviewed to ensure that the frontend uses the deployed API address and the backend permits the deployed frontend origin.

## 6. Known Limitations and Remaining Verification

The application is designed for the scope of the IIT Bombay warehouse management assessment.

The following limitations remain relevant:

- Physical shuttle hardware integration is not implemented.
- Shuttle movement animation is not implemented.
- Battery simulation and shuttle status editing are not implemented.
- Historical occupancy uses reproducible synthetic sample data rather than complete event-sourced reconstruction.
- Production-scale monitoring, backup, and advanced security infrastructure are outside the assessment scope.

The hosted application uses Render infrastructure and may experience free-tier cold starts.

Playwright execution remains a verification item until an actual successful run is confirmed and its result is recorded.

## 7. Responsibility and Technical Ownership

AI assistance was used as a development aid, not as a replacement for engineering responsibility.

The candidate is responsible for understanding and explaining:

- Frontend and backend architecture.
- Database relationships and persistence.
- Authentication and authorization.
- Warehouse loading and unloading workflows.
- API request and response handling.
- Validation and failure scenarios.
- Deployment configuration.
- Testing strategy and known limitations.

The submitted implementation and documentation are intended to reflect the actual application and its verified capabilities.

No test results, credentials, deployment outcomes, or implementation claims should be represented as verified without supporting evidence.

---

**Project:** Atlas Warehouse Management System  
**Assessment:** IIT Bombay – Full-Stack Software Engineer Technical Assessment  
**AI Assistance:** Used for development, review, testing support, debugging, and documentation.
