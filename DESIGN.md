# Design decisions

## Interpretation

The warehouse is a fixed 5×5 grid (A–E, 1–5). `A1` is modeled as a transfer point, while the remaining 24 locations are storage. A stored pallet has a one-to-one storage location. Load means a pallet is received at A1 and immediately placed into one selected free storage location. Unload makes its pallet pass through A1 and then leave stock; no separate A1 occupancy or tray-clear operation exists.

## Architecture and persistence

The React/Vite UI talks to a Django REST Framework API with token authentication. Django uses persistent SQLite locally/evaluation via `SQLITE_PATH`; its models cover locations, current/historical pallets, one shuttle, daily occupancy snapshots, user roles, and an audit event stream. Browser state is only a cached auth token and never replaces API state. The UI requests warehouse and shuttle data every four seconds; signed-in auditor/admin views also refresh dashboard data on that cadence.

Key API families are `/api/auth/`, `/api/warehouse/`, `/api/operations/`, `/api/shuttle/`, `/api/dashboard/`, and `/api/users/`. `/health/` is the unauthenticated readiness endpoint.

## Permissions

Authentication is mandatory after login. Every role can inspect the map, occupied pallet details, and shuttle status. Stock-operation endpoints permit only technicians and admins; the dashboard permits only auditors and admins; user creation, password reset, role assignment, and access removal permit only admins. UI visibility follows those rules, but the Django permission checks are authoritative.

## Validation and failure handling

The API requires every load field, a whole positive quantity, a real non-transfer destination, an unoccupied destination, and unique pallet number/barcode. Attempting to unload a free or invalid storage location produces a clear conflict/validation response. Transactions and row selection protect the check-and-change operation. Pallet records remain persisted after unload with `is_in_stock=false` and no location, preserving stock history without holding a storage slot. Failed API actions are reported in the UI.

Admin management intentionally creates/edits only technician and auditor accounts; it cannot demote, delete, or alter an admin account through the normal UI/API. This avoids accidental loss of the sole administrator during the demo. Passwords require 12–128 characters and no whitespace.

## Seven-day chart

`OccupancySnapshot` holds six reproducible synthetic daily samples plus today's count. The seeded historical points are not reconstructed from events; they are sample end-of-day warehouse measurements for demonstration. The seeder initialises today's point from the seeded inventory, and each subsequent load/unload refreshes today's sample, so the current dashboard count and today's plotted value agree. This is appropriate for a small assessment but not a full immutable event-sourcing system.

## Trade-offs and deferred work

The implementation uses database tokens rather than rotation/expiry-capable JWTs to keep the exercise self-contained. A real deployment should use a persistent managed relational database, a unique secret, production HTTPS/security settings, backup/monitoring, pagination, rate limiting, and immutable audit details. Shuttle status is deliberately stored/read-only as required; no hardware integration, status editing, battery simulation, or animated movement is included. Hosted deployment and GitHub publication are not represented as complete until actually performed and verified.
