import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "@mui/material/Button";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, ApiError } from "./api";
import type { Dashboard, Location, Shuttle, User, Warehouse } from "./types";

const canOperate = (role?: string) => role === "admin" || role === "technician";
const canAudit = (role?: string) => role === "admin" || role === "auditor";

function readableError(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "Unable to reach the warehouse API. Check that it is running.";
}

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("warehouse-token"),
  );
  const [user, setUser] = useState<User | null>(null);
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<Location | null>(null);
  const [notice, setNotice] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [showLoad, setShowLoad] = useState(false);

  const signOut = useCallback(() => {
    localStorage.removeItem("warehouse-token");
    setToken(null);
    setUser(null);
    setWarehouse(null);
    setDashboard(null);
    setSelected(null);
  }, []);

  const refresh = useCallback(
    async (currentToken: string, activeUser: User) => {
      try {
        const [map, shuttleResult, dash] = await Promise.all([
          api<Warehouse>("/api/warehouse/", {}, currentToken),
          api<Shuttle>("/api/shuttle/", {}, currentToken),
          canAudit(activeUser?.role)
            ? api<Dashboard>("/api/dashboard/", {}, currentToken)
            : Promise.resolve(null),
        ]);
        setWarehouse(map);
        setShuttle(shuttleResult);
        if (dash) setDashboard(dash);
        setSelected((previous) =>
          previous
            ? map.locations.find(
                (location) => location.code === previous.code,
              ) || null
            : null,
        );
        if (activeUser?.role === "admin")
          setUsers(await api<User[]>("/api/users/", {}, currentToken));
      } catch (requestError) {
        if (requestError instanceof ApiError && requestError.status === 401)
          signOut();
        else setError(readableError(requestError));
      }
    },
    [signOut],
  );

  useEffect(() => {
    if (!token) return;
    api<User>("/api/auth/me/", {}, token)
      .then((me) => {
        setUser(me);
        return refresh(token, me);
      })
      .catch(() => signOut());
  }, [token, refresh, signOut]);

  useEffect(() => {
    if (!token || !user) return;
    const interval = window.setInterval(() => refresh(token, user), 4000);
    return () => window.clearInterval(interval);
  }, [token, user, refresh]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ token: string; user: User }>(
        "/api/auth/login/",
        {
          method: "POST",
          body: JSON.stringify({
            username: form.get("username"),
            password: form.get("password"),
          }),
        },
      );
      localStorage.setItem("warehouse-token", result.token);
      setUser(result.user);
      setToken(result.token);
    } catch (requestError) {
      setError(readableError(requestError));
    }
  }

  async function unload() {
    if (
      !selected ||
      !token ||
      !user ||
      !window.confirm(
        `Unload ${selected.pallet?.pallet_number} from ${selected.code}?`,
      )
    )
      return;
    setError("");
    setNotice("");
    try {
      const result = await api<{ detail: string }>(
        "/api/operations/unload/",
        { method: "POST", body: JSON.stringify({ location: selected.code }) },
        token,
      );
      setNotice(result.detail);
      await refresh(token, user);
    } catch (requestError) {
      setError(readableError(requestError));
    }
  }

  async function logout() {
    if (token) {
      try {
        await api("/api/auth/logout/", { method: "POST" }, token);
      } catch {
        /* local removal still protects this browser */
      }
    }
    signOut();
  }

  if (!token || !user) return <Login error={error} onSubmit={login} />;
  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">WAREHOUSE OPERATIONS</p>
          <h1>Atlas Control</h1>
        </div>
        <div className="account">
          <span>
            {user.username} · <strong>{user.role}</strong>
          </span>
          <Button variant="outlined" color="inherit" onClick={logout}>
            Sign out
          </Button>
        </div>
      </header>
      <section className="intro">
        <div>
          <p className="eyebrow">LIVE FLOOR VIEW</p>
          <h2>5 × 5 warehouse floor</h2>
          <p>
            A1 is the transfer point. The floor refreshes automatically every
            four seconds.
          </p>
        </div>
        {canOperate(user.role) && (
          <Button
            variant="contained"
            onClick={() => {
              setShowLoad(true);
              setError("");
            }}
          >
            + Load pallet
          </Button>
        )}
      </section>
      {notice && (
        <p className="notice success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      <section className="metric-row" aria-label="Warehouse summary">
        <Metric
          label="Occupied"
          value={warehouse?.counts.occupied ?? "—"}
          accent="red"
        />
        <Metric
          label="Free storage"
          value={warehouse?.counts.free ?? "—"}
          accent="green"
        />
        <Metric
          label="Total storage"
          value={warehouse?.counts.capacity ?? "—"}
          accent="blue"
        />
        <Metric
          label="Shuttle battery"
          value={shuttle ? `${shuttle.battery_percentage}%` : "—"}
          accent="amber"
        />
      </section>
      <section className="workspace">
        <div className="panel floor-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">LOCATION MAP</p>
              <h2>Storage locations</h2>
            </div>
            <div className="legend">
              <span>
                <i className="transfer-dot" /> Transfer
              </span>
              <span>
                <i className="free-dot" /> Free
              </span>
              <span>
                <i className="occupied-dot" /> Occupied
              </span>
            </div>
          </div>
          <WarehouseGrid
            locations={warehouse?.locations || []}
            selected={selected?.code}
            onSelect={setSelected}
          />
        </div>
        <aside className="panel detail-panel">
          <p className="eyebrow">INSPECTION</p>
          <h2>{selected ? selected.code : "Select a location"}</h2>
          {selected ? (
            <LocationDetail
              location={selected}
              canOperate={canOperate(user.role)}
              onUnload={unload}
            />
          ) : (
            <p className="muted">
              Choose a tile to inspect its state and pallet details.
            </p>
          )}
        </aside>
      </section>
      <section className="lower-grid">
        <ShuttleCard shuttle={shuttle} />
        {canAudit(user.role) && <DashboardPanel dashboard={dashboard} />}
      </section>
      {user.role === "admin" && (
        <AdminPanel
          users={users}
          token={token}
          onChanged={() => refresh(token, user)}
          onError={setError}
        />
      )}
      {showLoad && (
        <LoadDialog
          locations={warehouse?.locations || []}
          token={token}
          onClose={() => setShowLoad(false)}
          onCompleted={async (message) => {
            setNotice(message);
            setShowLoad(false);
            await refresh(token, user);
          }}
          onError={setError}
        />
      )}
    </main>
  );
}

function Login({
  error,
  onSubmit,
}: {
  error: string;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <main className="login-page">
      <section className="login-card">
        <p className="eyebrow">ATLAS WAREHOUSE</p>
        <h1>Operations, in order.</h1>
        <p className="muted">
          Sign in to see the live floor, pallet records, and shuttle status.
        </p>
        {error && (
          <p className="notice error" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={onSubmit}>
          <label>
            Username
            <input name="username" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <Button type="submit" variant="contained" fullWidth>
            Sign in
          </Button>
        </form>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <article className={`metric ${accent}`}>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

function WarehouseGrid({
  locations,
  selected,
  onSelect,
}: {
  locations: Location[];
  selected?: string;
  onSelect: (location: Location) => void;
}) {
  const byCode = new Map(
    locations.map((location) => [location.code, location]),
  );
  return (
    <div className="warehouse-grid" aria-label="Warehouse map">
      {[1, 2, 3, 4, 5].flatMap((row) =>
        ["A", "B", "C", "D", "E"].map((column) => {
          const location = byCode.get(`${column}${row}`);
          if (!location) return null;
          const state = location.is_transfer_point
            ? "transfer"
            : location.pallet
              ? "occupied"
              : "free";
          return (
            <button
              key={location.code}
              onClick={() => onSelect(location)}
              className={`location ${state} ${selected === location.code ? "selected" : ""}`}
              aria-label={`${location.code}: ${location.is_transfer_point ? "transfer point" : location.pallet ? "occupied" : "free"}`}
            >
              <span>{location.code}</span>
              <small>
                {location.is_transfer_point
                  ? "A1"
                  : location.pallet
                    ? "Occupied"
                    : "Free"}
              </small>
            </button>
          );
        }),
      )}
    </div>
  );
}

function LocationDetail({
  location,
  canOperate,
  onUnload,
}: {
  location: Location;
  canOperate: boolean;
  onUnload: () => void;
}) {
  if (location.is_transfer_point)
    return (
      <>
        <p className="status transfer-status">Transfer point</p>
        <p className="muted">
          A1 is transient. Pallets pass through it while loading or unloading
          and are never retained there.
        </p>
      </>
    );
  if (!location.pallet)
    return (
      <>
        <p className="status free-status">Free storage location</p>
        <p className="muted">
          This location can receive one pallet through the Load workflow.
        </p>
      </>
    );
  const pallet = location.pallet;
  return (
    <div className="pallet-detail">
      <p className="status occupied-status">Occupied</p>
      <dl>
        <div>
          <dt>Pallet</dt>
          <dd>{pallet.pallet_number}</dd>
        </div>
        <div>
          <dt>Barcode</dt>
          <dd>{pallet.barcode}</dd>
        </div>
        <div>
          <dt>Product</dt>
          <dd>{pallet.product_name}</dd>
        </div>
        <div>
          <dt>Quantity</dt>
          <dd>{pallet.quantity}</dd>
        </div>
      </dl>
      {canOperate && (
        <Button color="error" variant="outlined" onClick={onUnload}>
          Unload pallet
        </Button>
      )}
    </div>
  );
}

function ShuttleCard({ shuttle }: { shuttle: Shuttle | null }) {
  return (
    <section className="panel shuttle-card">
      <p className="eyebrow">SHUTTLE STATUS</p>
      <h2>{shuttle?.identifier || "Awaiting data"}</h2>
      <div className="shuttle-line">
        <span className="status idle-status">
          {shuttle?.status || "Unknown"}
        </span>
        <strong>{shuttle?.battery_percentage ?? "—"}%</strong>
      </div>
      <div className="battery">
        <i style={{ width: `${shuttle?.battery_percentage ?? 0}%` }} />
      </div>
      <p className="muted">
        Database-backed status. Hardware movement and battery simulation are
        deliberately out of scope.
      </p>
    </section>
  );
}

function DashboardPanel({ dashboard }: { dashboard: Dashboard | null }) {
  const history = dashboard?.history || [];
  return (
    <section className="panel dashboard">
      <p className="eyebrow">AUDITOR DASHBOARD</p>
      <h2>Seven-day capacity history</h2>
      <div
        className="chart"
        aria-label="Seven day occupied and free capacity chart"
      >
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={history}>
            <XAxis dataKey="date" tickFormatter={(value) => value.slice(5)} />
            <YAxis domain={[0, 24]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="occupied_count"
              name="Occupied"
              stroke="#dc564f"
              strokeWidth={3}
            />
            <Line
              type="monotone"
              dataKey="free_count"
              name="Free"
              stroke="#2caa73"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="muted">
        Each point is the stored daily end-of-day sample; today is refreshed
        after every stock operation.
      </p>
      {dashboard?.recent_activity?.length ? (
        <div className="activity">
          <h3>Recent activity</h3>
          {dashboard.recent_activity.map((item) => (
            <p key={`${item.created_at}-${item.pallet_number}`}>
              <strong>{item.action}</strong> {item.pallet_number}{" "}
              {item.location ? `at ${item.location}` : ""}{" "}
              <span>by {item.actor}</span>
            </p>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function LoadDialog({
  locations,
  token,
  onClose,
  onCompleted,
  onError,
}: {
  locations: Location[];
  token: string;
  onClose: () => void;
  onCompleted: (message: string) => Promise<void>;
  onError: (message: string) => void;
}) {
  const freeLocations = useMemo(
    () =>
      locations.filter(
        (location) => !location.is_transfer_point && !location.pallet,
      ),
    [locations],
  );
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await api<{ detail: string }>(
        "/api/operations/load/",
        { method: "POST", body: JSON.stringify(Object.fromEntries(form)) },
        token,
      );
      await onCompleted(result.detail);
    } catch (requestError) {
      onError(readableError(requestError));
    }
  }
  return (
    <div className="dialog-backdrop" role="presentation">
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="load-title"
      >
        <div className="dialog-title">
          <div>
            <p className="eyebrow">INBOUND STOCK</p>
            <h2 id="load-title">Load a pallet</h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close load dialog"
          >
            ×
          </button>
        </div>
        <p className="muted">
          The pallet is received at A1 and immediately transferred to its
          selected free location.
        </p>
        <form onSubmit={submit} className="load-form">
          <label>
            Pallet number
            <input name="pallet_number" required maxLength={80} />
          </label>
          <label>
            Barcode
            <input name="barcode" required maxLength={120} />
          </label>
          <label>
            Item/product name
            <input name="product_name" required maxLength={180} />
          </label>
          <label>
            Quantity
            <input name="quantity" type="number" min="1" step="1" required />
          </label>
          <label>
            Destination storage location
            <select name="destination" required defaultValue="">
              {" "}
              <option value="" disabled>
                Select a free location
              </option>
              {freeLocations.map((location) => (
                <option key={location.code} value={location.code}>
                  {location.code}
                </option>
              ))}
            </select>
          </label>
          <div className="dialog-actions">
            <Button type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!freeLocations.length}
            >
              Confirm load
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

function AdminPanel({
  users,
  token,
  onChanged,
  onError,
}: {
  users: User[];
  token: string;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
}) {
  async function createUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError("");
    try {
      await api(
        "/api/users/",
        {
          method: "POST",
          body: JSON.stringify(
            Object.fromEntries(new FormData(event.currentTarget)),
          ),
        },
        token,
      );
      event.currentTarget.reset();
      await onChanged();
    } catch (error) {
      onError(readableError(error));
    }
  }
  async function updateUser(user: User, form: HTMLFormElement) {
    onError("");
    const values = Object.fromEntries(new FormData(form));
    if (!values.password) delete values.password;
    try {
      await api(
        `/api/users/${user.id}/`,
        { method: "PATCH", body: JSON.stringify(values) },
        token,
      );
      await onChanged();
    } catch (error) {
      onError(readableError(error));
    }
  }
  async function deactivate(user: User) {
    if (!window.confirm(`Remove ${user.username}'s access?`)) return;
    try {
      await api(`/api/users/${user.id}/`, { method: "DELETE" }, token);
      await onChanged();
    } catch (error) {
      onError(readableError(error));
    }
  }
  return (
    <section className="admin-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ADMINISTRATION</p>
          <h2>User access</h2>
        </div>
      </div>
      <div className="admin-grid">
        <form className="panel user-create" onSubmit={createUser}>
          <h3>Create user</h3>
          <label>
            Username
            <input name="username" required />
          </label>
          <label>
            Initial password
            <input type="password" name="password" minLength={12} required />
          </label>
          <label>
            Role
            <select name="role" defaultValue="technician">
              <option value="technician">Technician</option>
              <option value="auditor">Auditor</option>
            </select>
          </label>
          <Button type="submit" variant="contained">
            Create access
          </Button>
        </form>
        <div className="panel user-list">
          <h3>Existing non-admin users</h3>
          {users
            .filter((item) => item.role !== "admin")
            .map((item) => (
              <form
                key={item.id}
                className="user-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  updateUser(item, event.currentTarget);
                }}
              >
                <strong>{item.username}</strong>
                <select name="role" defaultValue={item.role}>
                  <option value="technician">Technician</option>
                  <option value="auditor">Auditor</option>
                </select>
                <input
                  name="password"
                  type="password"
                  minLength={12}
                  placeholder="New password (optional)"
                  aria-label={`New password for ${item.username}`}
                />
                <Button type="submit" size="small">
                  Save
                </Button>
                <Button
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => deactivate(item)}
                >
                  Remove
                </Button>
              </form>
            ))}
        </div>
      </div>
    </section>
  );
}
