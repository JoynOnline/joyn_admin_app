// Users data for the Users pages. Live data comes from the backend (see http.js);
// sample data is used only in mock mode.
import { http, MOCK } from "../api/http";
import { userMock } from "./userMock";

const PAGE_MAX = 100; // the most rows the API returns at once

// Dates are India days, the same as the API uses.
const indiaDay = (daysAgo = 0) =>
  new Date(Date.now() - daysAgo * 86400000).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
const registered = (f) => {
  switch (f.registeredDate) {
    case "Today":
      return { registeredFrom: indiaDay() };
    case "Last 7 Days":
      return { registeredFrom: indiaDay(7) };
    case "Last 30 Days":
      return { registeredFrom: indiaDay(30) };
    case "Custom Range":
      return {
        registeredFrom: f.registeredDateFrom,
        registeredTo: f.registeredDateTo,
      };
    default:
      return {};
  }
};
const pick = (map, value) => map[value] || "";
const VERIFIED = { Verified: "true", Unverified: "false" };

function paged(r, what) {
  if (!Array.isArray(r.data) || !r.summary || !Number.isInteger(r.total))
    throw new Error(`Invalid ${what} response.`);
  return { rows: r.data, total: r.total, summary: r.summary };
}

const path = (userId, rest = "") =>
  "/admin/users/" + encodeURIComponent(userId) + rest;

// GET /admin/users
export async function listUsers(filters = {}) {
  if (MOCK) return userMock.list(filters);
  const r = await http("/admin/users", {
    query: {
      q: filters.q,
      status: pick({ Active: "active", Inactive: "inactive" }, filters.status),
      hasBusiness: pick(
        { "Has Business": "true", "No Business": "false" },
        filters.businesses,
      ),
      loginMethod: pick(
        { Google: "google", Phone: "phone" },
        filters.loginMethod,
      ),
      emailVerified: pick(VERIFIED, filters.emailVerification),
      phoneVerified: pick(VERIFIED, filters.mobileVerification),
      lastActive: pick(
        {
          Today: "today",
          "Last 7 Days": "7d",
          "Last 30 Days": "30d",
          "Never Active": "never",
        },
        filters.lastActive,
      ),
      ...registered(filters),
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
      page: filters.page,
      limit: filters.limit,
    },
  });
  return paged(r, "user list");
}

// GET /admin/users/:id
export async function getUser(userId) {
  if (MOCK) return userMock.get(userId);
  const r = await http(path(userId));
  if (!r.data?.id || !r.data.stats) throw new Error("Invalid user response.");
  return r.data;
}

// GET /admin/users/:id/businesses   (every business the user owns)
export async function getUserBusinesses(userId) {
  if (MOCK) return userMock.businesses(userId);
  const r = await http(path(userId, "/businesses"));
  if (!Array.isArray(r.data)) throw new Error("Invalid business list response.");
  return r.data;
}

// GET /admin/users/:id/activity
export async function getUserActivity(userId, f) {
  if (MOCK) return userMock.activity(userId, f);
  const r = await http(path(userId, "/activity"), {
    query: { ...f, types: f.types.join(",") },
  });
  return { ...paged(r, "activity"), businesses: r.businesses || [] };
}

// GET /admin/users/:id/logins
export async function getUserLogins(userId, f) {
  if (MOCK) return userMock.logins(userId, f);
  const all = (v) => (v === "All" ? "" : v);
  const r = await http(path(userId, "/logins"), {
    query: {
      ...f,
      methods: f.methods.join(","),
      status: all(f.status).toLowerCase(),
      platform: all(f.platform),
      device: all(f.device),
    },
  });
  return paged(r, "login history");
}

// Every row that matches, for CSV export. `load` is called with { page, limit }.
export async function fetchAll(load) {
  const rows = [];
  for (let page = 1; ; page++) {
    const r = await load({ page, limit: PAGE_MAX });
    rows.push(...r.rows);
    if (!r.rows.length || rows.length >= r.total) return rows;
  }
}
