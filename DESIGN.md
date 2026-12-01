# Design Decisions – Atlas Warehouse Management System

## 1. Interpretation of the Assessment

The application implements a warehouse management system based on a fixed 5×5 grid.

The warehouse contains 25 locations:

- Columns: A–E.
- Rows: 1–5.
- A1: Dedicated pallet transfer point.
- Remaining 24 locations: Storage locations.

Each storage location can hold a maximum of one pallet.

A1 is treated as a transient transfer point rather than a permanent storage location.

### Warehouse Operations

**Loading**

A pallet is received at A1 and immediately transferred to a selected free storage location. The operation is completed within the application without requiring physical shuttle movement or animation.

**Unloading**

A pallet is retrieved from its storage location, returned through A1, and removed from warehouse stock. No separate transfer-point clearing operation is required.

The implementation uses synthetic warehouse data and focuses on demonstrating inventory workflows, access control, persistence, and operational visibility.

## 2. System Architecture

The application follows a client-server architecture with separate frontend and backend repositories.

### Frontend

The frontend is developed using:

- React
- TypeScript
- Vite

The frontend communicates with the backend through REST API requests.

Its responsibilities include:

- Displaying the warehouse grid.
- Presenting pallet and shuttle information.
- Providing role-specific interfaces.
- Collecting and validating user input.
- Displaying operation results and errors.
- Refreshing warehouse information across active sessions.

### Backend

The backend uses:

- Python
- Django
- Django REST Framework

The backend is responsible for:

- Authentication and authorization.
- Warehouse inventory management.
- Pallet loading and unloading.
- User and role management.
- Shuttle information.
- Historical occupancy data.
- Audit event recording.

The backend is the authoritative source of application state. Browser-side state is limited to authentication information and cached interface data; it does not replace persistent API data.

### Database and Persistence

The application supports two database configurations:

**Local evaluation**

SQLite is supported through the `SQLITE_PATH` environment variable, allowing the assessment evaluator to create and use an isolated local database.

**Hosted deployment**

PostgreSQL is used for hosted persistence.

The database stores warehouse locations, pallet records, shuttle information, user accounts and roles, occupancy snapshots, and audit events.

The application uses Django migrations to maintain the database schema.

Demo accounts and reproducible sample warehouse data are initialized through the backend's `seed_demo` management command.

## 3. Data Model and Relationships

The backend maintains the following logical entities:

| Entity | Responsibility |
|---|---|
| Location | Represents warehouse grid positions and their storage/transfer-point characteristics |
| Pallet | Stores pallet identifiers, barcode, product information, quantity, and stock status |
| Shuttle | Stores shuttle identifier, operational status, and battery percentage |
| User and Role | Represents authenticated users and their assigned permissions |
| OccupancySnapshot | Stores daily warehouse occupancy information |
| Audit Event | Records relevant warehouse and administrative events |

### Important Data Relationships

- Each storage location can contain at most one active pallet.
- A pallet in stock is associated with its current storage location.
- Unloaded pallets remain in the database as historical records.
- An unloaded pallet has `is_in_stock=false` and no active storage location.
- A1 is not represented as a permanent occupied storage slot.
- The shuttle is represented by database-backed status information.

These relationships preserve inventory history without allowing unloaded pallets to occupy storage capacity.

## 4. API Organization

The backend exposes REST API endpoint families organized around application responsibilities.

| Endpoint family | Responsibility |
|---|---|
| `/api/auth/` | Authentication and login |
| `/api/warehouse/` | Warehouse locations and pallet inspection |
| `/api/operations/` | Pallet loading and unloading |
| `/api/shuttle/` | Shuttle information |
| `/api/dashboard/` | Occupancy statistics and historical information |
| `/api/users/` | Administrative user management |
| `/health/` | Unauthenticated application readiness check |

The health endpoint is accessible without authentication so that deployment infrastructure and evaluators can verify backend availability.

The frontend uses the configured API base URL rather than depending on a hardcoded development address.

## 5. Authentication and Authorization

The system implements token-based authentication using Django REST Framework.

After successful authentication, the frontend uses the returned authentication token for protected API requests.

Authentication is required for application operations and protected information.

### Role-Based Access Control

Three roles are implemented.

#### Admin

Administrators have access to all application features.

Responsibilities include:

- Viewing the warehouse map and pallet information.
- Loading and unloading pallets.
- Accessing the auditor dashboard.
- Creating user accounts.
- Assigning auditor and technician roles.
- Resetting user passwords.
- Removing user access.

#### Auditor

Auditors have read-only access.

They can:

- Inspect warehouse occupancy.
- View pallet placement and details.
- Access current warehouse statistics.
- Review historical occupancy information.
- View shuttle status.

Auditors cannot perform stock operations or manage users.

#### Technician

Technicians are responsible for stock operations.

They can:

- View the warehouse map.
- Inspect pallet details.
- View shuttle status.
- Load pallets.
- Unload pallets.

They cannot access administrative user management or the auditor dashboard.

### Enforcement

Role restrictions are implemented at two levels:

1. The frontend conditionally displays functionality based on the authenticated user's role.
2. The Django backend independently enforces permissions on protected endpoints.

Backend authorization is authoritative. Hiding a button in the frontend is not considered a security boundary.

### Administrative Safeguard

The normal user-management interface and API are intentionally limited to technician and auditor account management.

Administrative operations cannot demote, delete, or modify an administrator account through the normal management workflow.

This reduces the risk of accidentally removing the only administrator during the demonstration.

## 6. Validation and Failure Handling

Validation is primarily enforced by the backend so that requests cannot bypass application rules by directly calling API endpoints.

### Pallet Loading Validation

The backend requires:

- Pallet number.
- Barcode.
- Product/item name.
- Quantity.
- Destination location.

The following constraints apply:

1. All required fields must be supplied.
2. Quantity must be a whole positive number.
3. The destination must be a valid warehouse storage location.
4. A1 cannot be selected as a permanent storage destination.
5. The destination must be unoccupied.
6. Pallet numbers must be unique.
7. Barcodes must be unique.

Invalid requests are rejected with appropriate API validation responses.

### Pallet Unloading Validation

The backend verifies that:

- The selected location exists.
- The location is a storage location.
- The location currently contains a pallet.

Attempting to unload an empty or invalid location produces an appropriate validation or conflict response.

### Database Consistency

Warehouse operations must preserve the one-pallet-per-storage-location constraint.

Transactions and row selection are used to protect the check-and-change operation during loading and unloading.

Unloaded pallet records are retained with `is_in_stock=false` and no active location.

This maintains historical inventory information without consuming storage capacity.

### Frontend Failure Handling

The frontend communicates operation success and failure to the user.

Failed API requests are reported through the interface rather than being treated as successful warehouse operations.

## 7. Warehouse State Synchronization

The application must reflect changes made by another active session within five seconds under normal operating conditions.

Polling was selected instead of implementing WebSockets because the assessment does not require real-time hardware communication or a continuous event stream.

The frontend requests updated warehouse and shuttle information every four seconds.

Signed-in administrator and auditor views also refresh dashboard information on the same cadence.

This approach:

- Keeps the implementation relatively simple.
- Avoids additional real-time infrastructure.
- Supports updates across separate browser sessions.
- Provides sufficient refresh frequency for the assessment's requirements.

The four-second polling interval is an application-level design choice; actual update latency remains dependent on network and server response times.

## 8. Shuttle Status

The application maintains one shuttle record in the database.

The shuttle information includes:

- Shuttle identifier.
- Operational status.
- Battery percentage.

All authenticated roles can view shuttle information.

Shuttle status is read-only in the application.

Physical hardware integration, movement animation, battery simulation, and status editing are intentionally excluded because they are not required by the assessment.

## 9. Seven-Day Occupancy Dashboard

The auditor dashboard presents current warehouse capacity information and historical occupancy.

The warehouse has a total capacity of 24 storage locations.

The dashboard distinguishes:

- Occupied storage locations.
- Free storage locations.
- Historical occupied capacity.
- Historical free capacity.

### Historical Data Definition

The `OccupancySnapshot` model stores six reproducible synthetic historical daily samples together with today's occupancy count.

The seven displayed points represent:

- Six historical daily samples.
- One current-day sample.

The historical points are sample end-of-day warehouse measurements generated for demonstration purposes.

They are not reconstructed from the audit event stream.

The seeder initializes today's occupancy value using the seeded warehouse inventory.

Subsequent successful loading and unloading operations refresh today's occupancy sample so that the current dashboard count and today's plotted value remain consistent.

For each daily sample:

`Free Capacity = 24 - Occupied Locations`

This provides a reproducible seven-day occupancy view while keeping the distinction between historical sample data and actual current inventory clear.

### Limitation

The implementation is not a complete immutable historical event-sourcing system.

Historical sample values are provided for demonstration and should not be interpreted as a verified record of actual warehouse activity.

## 10. Security Considerations

The application implements several safeguards:

- Authentication for protected operations.
- Backend-enforced role permissions.
- Unique pallet identifiers and barcodes.
- Validation of warehouse destinations.
- Positive integer quantity validation.
- Restricted administrative account management.
- Separation of environment configuration from public source code.

Demo passwords are provided through environment variables and the IIT Bombay assessment submission form.

Hosted passwords and secret keys are not stored in public repositories or documentation.

### Password Policy

The application uses a password length requirement of 12–128 characters with no whitespace for the assessment demo account configuration.

### Production Security Considerations

The implementation is designed for the assessment environment rather than production deployment at industrial scale.

Further improvements for a production environment would include:

- Token rotation and expiration policies.
- Enhanced session and credential lifecycle management.
- Rate limiting and brute-force protection.
- Detailed immutable audit records.
- Database backup and recovery procedures.
- Monitoring and alerting.
- Additional security hardening.

## 11. Engineering Trade-offs

Several implementation choices were made to balance scope, reliability, and assessment requirements.

### Database Token Authentication

Database-backed tokens were selected instead of implementing a more elaborate JWT lifecycle.

This keeps authentication self-contained within the Django application.

A production deployment would benefit from explicit token rotation, expiration, and revocation policies.

### Polling Instead of WebSockets

Four-second polling was selected because it satisfies the stated cross-session update requirement without requiring additional infrastructure.

### Synthetic Historical Data

Reproducible historical occupancy samples were selected instead of implementing a complete event-reconstruction system.

This keeps the dashboard understandable and repeatable during evaluation.

### Immediate Shuttle Operations

Loading and unloading operations complete immediately.

The application focuses on inventory correctness rather than physical shuttle movement or hardware simulation.

### Administrative Protection

Normal user-management operations cannot modify or remove administrator accounts, reducing the possibility of accidental administrative lockout.

## 12. Known Limitations and Deferred Work

The following capabilities are outside the current assessment implementation:

- Physical shuttle hardware integration.
- Animated warehouse movement.
- Battery simulation.
- Shuttle status editing.
- Full event-sourced historical occupancy reconstruction.
- Production-grade monitoring and backup infrastructure.
- Advanced token lifecycle management.
- Large-scale inventory pagination and optimization.

These limitations do not remove the core assessment workflows for warehouse inspection, pallet operations, role-based access, shuttle visibility, and historical occupancy reporting.

## 13. Deployment Architecture

The application is deployed through separate Render services.

| Component | Technology | Hosting |
|---|---|---|
| Frontend | React, TypeScript, Vite | Render Static Site |
| Backend | Django REST Framework | Render Web Service |
| Database | PostgreSQL | Render PostgreSQL |

The frontend communicates with the backend through its configured HTTPS API URL.

The backend permits the deployed frontend origin through its CORS configuration.

SQLite remains available for local evaluation through `SQLITE_PATH`.

Hosted persistence uses PostgreSQL rather than relying on an ephemeral application filesystem.

Free-tier hosting may introduce cold starts after periods of inactivity.

## 14. Assessment Scope and Implementation Priorities

The implementation prioritizes the explicitly requested assessment requirements:

1. Responsive 5×5 warehouse visualization.
2. Persistent pallet and location information.
3. Pallet loading and unloading.
4. Role-based access control.
5. Database-backed shuttle status.
6. Current occupancy statistics.
7. Seven-day historical occupancy chart.
8. Cross-session warehouse updates.
9. Candidate-authored Playwright testing.
10. Reproducible local evaluation and hosted deployment.

Additional infrastructure and physical automation were deliberately avoided so that effort remained focused on the required application workflows.

## 15. Documentation References

The following documentation is maintained in the frontend repository:

- `README.md` – Project overview, setup, deployment, and testing.
- `DESIGN.md` – Architecture, assumptions, validation, permissions, and engineering decisions.
- `AI_USAGE.md` – AI-assisted development and verification record.

The backend repository contains its own `README.md`, environment example, deployment configuration, and Django setup instructions.

---

**Project:** Atlas Warehouse Management System  
**Assessment:** IIT Bombay – Full-Stack Software Engineer Technical Assessment  
**Frontend:** React + TypeScript + Vite  
**Backend:** Django REST Framework  
**Database:** PostgreSQL / SQLite  
**Deployment:** Render
