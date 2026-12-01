export type Role = "admin" | "auditor" | "technician";
export type User = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  role: Role;
};
export type Pallet = {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location_code: string | null;
  is_in_stock: boolean;
  loaded_at: string;
  unloaded_at: string | null;
};
export type Location = {
  code: string;
  column: string;
  row: number;
  is_transfer_point: boolean;
  pallet?: Pallet;
};
export type Counts = { occupied: number; free: number; capacity: number };
export type Warehouse = { locations: Location[]; counts: Counts };
export type Shuttle = {
  identifier: string;
  status: string;
  battery_percentage: number;
  updated_at: string;
};
export type Snapshot = {
  date: string;
  occupied_count: number;
  free_count: number;
};
export type Activity = {
  action: string;
  location: string | null;
  pallet_number: string;
  actor: string;
  created_at: string;
};
export type Dashboard = {
  counts: Counts;
  history: Snapshot[];
  recent_activity: Activity[];
};
