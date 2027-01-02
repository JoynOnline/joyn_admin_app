// Sidebar order. `group` makes the sidebar sections,
// `sub` is the one-line description under the page title.
export const NAV = [
  {
    key: "dashboard",
    label: "Dashboard",
    to: "/",
    icon: "grid",
    group: "Overview",
    sub: "How your network of businesses is doing today.",
  },
  {
    key: "tenants",
    label: "Businesses",
    to: "/tenants",
    icon: "store",
    group: "Manage",
    sub: "Search, review and support every business on Joyn.",
  },
  {
    key: "users",
    label: "Users",
    to: "/users",
    icon: "users",
    group: "Manage",
    sub: "Search, review and support every registered user.",
  },
  {
    key: "sync",
    label: "Sync monitor",
    to: "/sync",
    icon: "sync",
    group: "Manage",
    sub: "Offline sync health and failed pushes.",
  },
  {
    key: "notifications",
    label: "Notifications",
    to: "/notifications",
    icon: "bell",
    group: "Manage",
    sub: "Send updates to the people using Joyn.",
  },
  {
    key: "support",
    label: "Support",
    to: "/support",
    icon: "chat",
    group: "Manage",
    sub: "Tickets from businesses, newest first.",
  },
  {
    key: "deletion",
    label: "Deletion requests",
    to: "/deletion",
    icon: "trash",
    group: "Compliance",
    sub: "Account deletion requests from the app and the web page.",
  },
  {
    key: "demo",
    label: "Demo account",
    to: "/demo",
    icon: "play",
    group: "Compliance",
    sub: "A test business for Play Store and App Store reviewers.",
  },
  {
    key: "compliance",
    label: "Compliance",
    to: "/compliance",
    icon: "shield",
    group: "Compliance",
    sub: "Policy versions and data export requests.",
  },
  {
    key: "config",
    label: "App config",
    to: "/config",
    icon: "sliders",
    group: "System",
    sub: "App versions, maintenance mode and feature flags.",
  },
  {
    key: "audit",
    label: "Audit logs",
    to: "/audit",
    icon: "log",
    group: "System",
    sub: "Every admin action. Read-only.",
  },
];

// Dates read like "14 Nov 2026", "02 Oct", "02 Oct, 6:40 PM"
const M = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const p2 = (n) => String(n).padStart(2, "0");
export const fmtDMY = (d) => {
  if (!d) return "-";
  const x = new Date(d);
  return `${p2(x.getDate())} ${M[x.getMonth()]} ${x.getFullYear()}`;
};
export const fmtDM = (d) => {
  if (!d) return "-";
  const x = new Date(d);
  return `${p2(x.getDate())} ${M[x.getMonth()]}`;
};
export const fmtDT = (d) => {
  if (!d) return "-";
  const x = new Date(d);
  const h = x.getHours();
  return `${fmtDM(d)}, ${h % 12 || 12}:${p2(x.getMinutes())} ${h < 12 ? "AM" : "PM"}`;
};
export const rel = (d) => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  if (m < 1440) return Math.round(m / 60) + " hr ago";
  return Math.round(m / 1440) + " days ago";
};
export const relDay = (d) => {
  if (!d) return "Never";
  const n = Math.round((Date.now() - new Date(d)) / 86400000);
  return n < 1 ? "Today" : n === 1 ? "Yesterday" : n + " days ago";
};

const KIND = {
  ACTIVE: "ok",
  COMPLETED: "ok",
  SOLVED: "ok",
  READY: "ok",
  ON: "ok",
  LIVE: "ok",
  PENDING: "wa",
  APPROVED: "wa",
  OPEN: "wa",
  REPLIED: "wa",
  PREPARING: "wa",
  BLOCKED: "er",
  FAILED: "er",
  REVOKED: "er",
  DELETED: "er",
};
export const kindOf = (s) => KIND[s] || "";
export const labelOf = (s) => s.charAt(0) + s.slice(1).toLowerCase();

// 9812582105 -> +91 98125 82105. Never cut off, never wrapped.
export function phoneText(p) {
  if (!p) return "-";
  const d = String(p).replace(/\D/g, "");
  const t = d.length === 12 && d.startsWith("91") ? d.slice(2) : d;
  return t.length === 10 ? `+91 ${t.slice(0, 5)} ${t.slice(5)}` : String(p);
}

// A spreadsheet treats a cell starting with = + - @ as a formula. Names are typed by users, so neutralise them.
export const csvSafe = (v) =>
  typeof v === "string" && /^[=+\-@\t\r]/.test(v) && !/^\+?[\d\s]+$/.test(v)
    ? "'" + v
    : v;

export function downloadCsv(name, head, rows) {
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const blob = new Blob(
    [[head, ...rows].map((r) => r.map(q).join(",")).join("\n")],
    { type: "text/csv" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
