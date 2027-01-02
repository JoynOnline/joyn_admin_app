// Sample users for mock mode only (tests, or VITE_USE_MOCK=1 in development). Same shapes as the live API.
import { db } from "../api/db";

const mockUsers = [
  {
    id: 768,
    name: "Ava Jones",
    email: "lline@yandex.ru",
    phone: "+91 98125 82105",
    businesses: 2,
    registeredAt: "2026-07-28",
    lastActive: "2026-12-22",
    status: "ACTIVE",
    loginMethod: "Google",
    emailVerified: false,
    phoneVerified: true,
  },
  {
    id: 854,
    name: "Samuel Young",
    email: "ahana@mail.ru",
    phone: "+91 98210 44521",
    businesses: 1,
    registeredAt: "2026-07-01",
    lastActive: "2026-12-18",
    status: "ACTIVE",
    loginMethod: "Google",
    emailVerified: false,
    phoneVerified: true,
  },
  {
    id: 992,
    name: "Lincoln Rogers",
    email: "seannand@mail.ru",
    phone: "+91 98125 88210",
    businesses: 0,
    registeredAt: "2026-08-08",
    lastActive: "2026-12-10",
    status: "ACTIVE",
    loginMethod: "Phone",
    emailVerified: false,
    phoneVerified: false,
  },
  {
    id: 523,
    name: "Claire Peterson",
    email: "clairel@gmail.com",
    phone: "+91 98765 41230",
    businesses: 3,
    registeredAt: "2026-01-03",
    lastActive: "2026-11-03",
    status: "ACTIVE",
    loginMethod: "Google",
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: 875,
    name: "Christopher James",
    email: "qamah0@mail.ru",
    phone: "+91 98120 78110",
    businesses: 0,
    registeredAt: "2026-05-14",
    lastActive: null,
    status: "INACTIVE",
    loginMethod: "Phone",
    emailVerified: false,
    phoneVerified: false,
  },
  {
    id: 778,
    name: "Oliver Roberts",
    email: "mjolcoto@mail.ru",
    phone: "+91 99123 78110",
    businesses: 2,
    registeredAt: "2026-02-21",
    lastActive: "2026-12-21",
    status: "ACTIVE",
    loginMethod: "Google",
    emailVerified: true,
    phoneVerified: true,
  },
  {
    id: 367,
    name: "Ethan Hernandez",
    email: "xteriors@gmail.com",
    phone: "+91 98001 31004",
    businesses: 1,
    registeredAt: "2026-11-08",
    lastActive: "2026-11-20",
    status: "INACTIVE",
    loginMethod: "Phone",
    emailVerified: true,
    phoneVerified: false,
  },
  {
    id: 1000,
    name: "Christian Brooks",
    email: "maka@yandex.ru",
    phone: "+91 98989 11002",
    businesses: 0,
    registeredAt: "2026-09-26",
    lastActive: "2026-12-22",
    status: "ACTIVE",
    loginMethod: "Google",
    emailVerified: false,
    phoneVerified: true,
  },
];

const clone = (value) => JSON.parse(JSON.stringify(value));
const matches = (user, filters) => {
  const query = filters.q.trim().toLowerCase();
  const today = new Date();
  const daysAgo = (date) =>
    date ? Math.floor((today - new Date(date)) / 86400000) : null;
  const registrationAge = daysAgo(user.registeredAt);
  const lastActiveAge = daysAgo(user.lastActive);
  const registrationMatches =
    !filters.registeredDate ||
    filters.registeredDate === "All" ||
    (filters.registeredDate === "Today" && registrationAge === 0) ||
    (filters.registeredDate === "Last 7 Days" &&
      registrationAge >= 0 &&
      registrationAge <= 7) ||
    (filters.registeredDate === "Last 30 Days" &&
      registrationAge >= 0 &&
      registrationAge <= 30) ||
    (filters.registeredDate === "Custom Range" &&
      (!filters.registeredDateFrom ||
        user.registeredAt >= filters.registeredDateFrom) &&
      (!filters.registeredDateTo ||
        user.registeredAt <= filters.registeredDateTo));
  const lastActiveMatches =
    !filters.lastActive ||
    filters.lastActive === "All" ||
    (filters.lastActive === "Never Active" && !user.lastActive) ||
    (filters.lastActive === "Today" && lastActiveAge === 0) ||
    (filters.lastActive === "Last 7 Days" &&
      lastActiveAge >= 0 &&
      lastActiveAge <= 7) ||
    (filters.lastActive === "Last 30 Days" &&
      lastActiveAge >= 0 &&
      lastActiveAge <= 30);
  return (
    (!query ||
      [user.name, user.email, user.phone]
        .join(" ")
        .toLowerCase()
        .includes(query)) &&
    (filters.status === "All" ||
      user.status === filters.status.toUpperCase()) &&
    registrationMatches &&
    (filters.businesses === "All" ||
      (filters.businesses === "Has Business"
        ? user.businesses > 0
        : user.businesses === 0)) &&
    (filters.loginMethod === "All" ||
      user.loginMethod === filters.loginMethod) &&
    (filters.emailVerification === "All" ||
      (filters.emailVerification === "Verified"
        ? user.emailVerified
        : !user.emailVerified)) &&
    (filters.mobileVerification === "All" ||
      (filters.mobileVerification === "Verified"
        ? user.phoneVerified
        : !user.phoneVerified)) &&
    lastActiveMatches
  );
};

const summary = () => ({
  total: mockUsers.length,
  active: mockUsers.filter((u) => u.status === "ACTIVE").length,
  newUsers: mockUsers.filter(
    (u) => Date.now() - new Date(u.registeredAt) <= 30 * 86400000,
  ).length,
});

const later = (value) =>
  new Promise((resolve) => setTimeout(() => resolve(clone(value)), 120));
const pageOf = (rows, { page = 1, limit = 20 } = {}) =>
  rows.slice((page - 1) * limit, page * limit);
const find = (userId) => {
  const user = mockUsers.find((item) => String(item.id) === String(userId));
  if (!user) throw new Error("User not found.");
  return user;
};
const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();

const owned = (user) =>
  db.tenants.slice(0, user.businesses).map((t) => ({
    id: t.id,
    name: t.name,
    email: null,
    category: null,
    businessType: null,
    city: null,
    status: t.status,
    createdAt: t.joined,
    lastActive: t.lastSync,
    counts: {
      sales: t.sales,
      purchases: t.purchases,
      items: t.items,
      parties: t.parties,
      team: 0,
      payments: 0,
    },
  }));

const activityOf = (user) => {
  const titles = [
    ["sale", "Item Sold"],
    ["payment", "Payment In"],
    ["purchase", "Item Purchased"],
    ["team", "Team Member Joined"],
  ];
  return owned(user).flatMap((b, i) =>
    titles.map(([type, title], k) => ({
      id: `activity-${b.id}-${k}`,
      type,
      title,
      business: b.name,
      businessId: b.id,
      date: hoursAgo(i * 30 + k * 9 + 1),
    })),
  );
};

const loginsOf = (user) =>
  [true, false, true].map((ok, i) => ({
    id: `login-${user.id}-${i}`,
    method: user.loginMethod,
    status: ok ? "Success" : "Failed",
    failureReason: ok ? null : "Invalid or expired OTP",
    device: i === 2 ? "Windows" : "Android",
    platform: i === 2 ? "Web" : "Mobile App",
    os: i === 2 ? "Windows" : "Android 14",
    browser: i === 2 ? "Chrome" : "Android App",
    ip: "203.0.113.10",
    date: hoursAgo(i * 20 + 2),
  }));

const inRange = (date, { from, to }) => {
  const day = date.slice(0, 10);
  return (!from || day >= from) && (!to || day <= to);
};
const has = (values, q) =>
  !q || values.filter(Boolean).join(" ").toLowerCase().includes(q.toLowerCase());
const order = (rows, sort) =>
  [...rows].sort(
    (a, b) => (new Date(b.date) - new Date(a.date)) * (sort === "oldest" ? -1 : 1),
  );

export const userMock = {
  async list(filters) {
    const rows = mockUsers
      .filter((user) => matches(user, filters))
      .sort(
        (a, b) =>
          String(a[filters.sortBy] ?? "").localeCompare(
            String(b[filters.sortBy] ?? ""),
            undefined,
            { numeric: true },
          ) * (filters.sortDir === "desc" ? -1 : 1),
      );
    return later({
      rows: pageOf(rows, filters),
      total: rows.length,
      summary: summary(),
    });
  },
  async get(userId) {
    const user = find(userId);
    const businesses = owned(user);
    const sum = (key) => businesses.reduce((n, b) => n + b.counts[key], 0);
    return later({
      ...user,
      stats: {
        businesses: user.businesses,
        sales: sum("sales"),
        purchases: sum("purchases"),
        items: sum("items"),
        parties: sum("parties"),
        paymentsIn: 0,
        paymentsOut: 0,
      },
      recentActivity: order(activityOf(user)).slice(0, 4),
      recentLogins: order(loginsOf(user)).slice(0, 3),
    });
  },
  businesses: async (userId) => later(owned(find(userId))),
  async activity(userId, f) {
    const all = activityOf(find(userId));
    const rows = all.filter(
      (a) =>
        has([a.title, a.business], f.q) &&
        (!f.types.length || f.types.includes(a.type)) &&
        (!f.businessId || a.businessId === f.businessId) &&
        inRange(a.date, f),
    );
    const today = hoursAgo(0).slice(0, 10);
    return later({
      rows: pageOf(order(rows, f.sort), f),
      total: rows.length,
      summary: {
        total: all.length,
        today: all.filter((a) => a.date.slice(0, 10) === today).length,
      },
      businesses: owned(find(userId)).map(({ id, name }) => ({ id, name })),
    });
  },
  async logins(userId, f) {
    const all = order(loginsOf(find(userId)));
    const rows = all.filter(
      (l) =>
        has([l.method, l.device, l.platform, l.os, l.browser, l.ip], f.q) &&
        (!f.methods.length || f.methods.includes(l.method)) &&
        (f.status === "All" || l.status === f.status) &&
        (f.platform === "All" || l.platform === f.platform) &&
        (f.device === "All" || l.device === f.device) &&
        inRange(l.date, f),
    );
    const good = all.filter((l) => l.status === "Success");
    return later({
      rows: pageOf(order(rows, f.sort), f),
      total: rows.length,
      summary: {
        total: all.length,
        success: good.length,
        failed: all.length - good.length,
        lastLogin: good[0]?.date || null,
      },
    });
  },
};
