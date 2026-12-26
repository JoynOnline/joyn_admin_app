// Static users data for the first UI release. Backend integration can be added
// later without changing the Users screens or their response shape.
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
    avatar: "",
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
    loginMethod: "Apple",
    emailVerified: false,
    phoneVerified: true,
    avatar: "",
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
    avatar: "",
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
    avatar: "",
  },
  {
    id: 875,
    name: "Christopher James",
    email: "qamah0@mail.ru",
    phone: "+91 98120 78110",
    businesses: 0,
    registeredAt: "2026-05-14",
    lastActive: null,
    status: "BLOCKED",
    loginMethod: "Phone",
    emailVerified: false,
    phoneVerified: false,
    avatar: "",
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
    avatar: "",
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
    avatar: "",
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
    loginMethod: "Apple",
    emailVerified: false,
    phoneVerified: true,
    avatar: "",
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

export async function listUsers(filters = {}) {
  const rows = mockUsers.filter((user) => matches(user, filters));
  const sorted = [...rows].sort((a, b) => {
    const av = a[filters.sortBy] ?? "";
    const bv = b[filters.sortBy] ?? "";
    return (
      String(av).localeCompare(String(bv), undefined, { numeric: true }) *
      (filters.sortDir === "desc" ? -1 : 1)
    );
  });
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 8;
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          rows: clone(sorted.slice((page - 1) * limit, page * limit)),
          total: rows.length,
          summary: summary(),
        }),
      120,
    ),
  );
}

export async function getUser(userId) {
  const user = mockUsers.find((item) => String(item.id) === String(userId));
  if (!user) throw new Error("User not found.");
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          clone({
            ...user,
            fullName: user.name,
            activity: [],
            authentication: [],
            accountHistory: [],
          }),
        ),
      120,
    ),
  );
}
