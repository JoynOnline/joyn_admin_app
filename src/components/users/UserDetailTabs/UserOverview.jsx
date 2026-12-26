import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Users,
  Wallet,
  XCircle,
  LockKeyhole,
  Laptop,
} from "lucide-react";

// =====================================================
// ILLUSTRATIVE DEMO DATA
// Replace these values with API response later.
// =====================================================

const DEMO_STATS = {
  businesses: 5,
  sales: 648,
  purchases: 287,
  items: 1055,
  parties: 124,
  paymentIn: 186,
  paymentOut: 93,
  totalSalesAmount: 1845000,
  totalPurchaseAmount: 1128000,
  totalPaymentIn: 1425000,
  totalPaymentOut: 875000,
};

const DEMO_BUSINESSES = [
  {
    id: "BUS-1001",
    name: "Joyn Retail Store",
    email: "joyn.retail@example.com",
    category: "Retail",
    sales: 245,
    purchases: 98,
    items: 420,
    parties: 48,
    status: "Active",
  },
  {
    id: "BUS-1002",
    name: "Pankaj Electronics",
    email: "pankaj.electronics@example.com",
    category: "Electronics",
    sales: 186,
    purchases: 82,
    items: 310,
    parties: 32,
    status: "Active",
  },
  {
    id: "BUS-1003",
    name: "Shree Ganesh Traders",
    email: "ganesh.traders@example.com",
    category: "Wholesale",
    sales: 112,
    purchases: 65,
    items: 195,
    parties: 25,
    status: "Active",
  },
  {
    id: "BUS-1004",
    name: "Urban Fashion Hub",
    email: "urbanfashion@example.com",
    category: "Fashion",
    sales: 78,
    purchases: 30,
    items: 95,
    parties: 14,
    status: "Active",
  },
  {
    id: "BUS-1005",
    name: "A1 Wholesale Mart",
    email: "a1wholesale@example.com",
    category: "Wholesale",
    sales: 27,
    purchases: 12,
    items: 35,
    parties: 5,
    status: "Inactive",
  },
];

const DEMO_ACTIVITIES = [
  {
    id: "ACT-1001",
    title: "New Sale Created",
    description: "Invoice INV-102 created successfully.",
    business: "Joyn Retail Store",
    time: "Today, 10:30 AM",
    type: "sale",
    status: "success",
  },
  {
    id: "ACT-1002",
    title: "New Item Added",
    description: "iPhone 15 added to inventory.",
    business: "Pankaj Electronics",
    time: "Today, 10:15 AM",
    type: "item",
    status: "success",
  },
  {
    id: "ACT-1003",
    title: "Payment Received",
    description: "₹2,500 received from Rahul Traders.",
    business: "Joyn Retail Store",
    time: "Today, 09:45 AM",
    type: "payment",
    status: "success",
  },
  {
    id: "ACT-1004",
    title: "New Party Created",
    description: "Rahul Traders added as a customer.",
    business: "Shree Ganesh Traders",
    time: "Yesterday, 04:20 PM",
    type: "party",
    status: "success",
  },
];

const DEMO_LOGINS = [
  {
    id: "AUTH-1001",
    method: "Google",
    device: "Android",
    date: "Today, 10:30 AM",
    status: "Success",
  },
  {
    id: "AUTH-1002",
    method: "Phone",
    device: "Android",
    date: "Yesterday, 09:15 AM",
    status: "Failed",
  },
  {
    id: "AUTH-1003",
    method: "Google",
    device: "Windows",
    date: "22 Dec 2026, 04:20 PM",
    status: "Success",
  },
];

// =====================================================
// HELPERS
// =====================================================

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}

function getInitials(name = "User") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getActivityIcon(type) {
  const icons = {
    sale: ShoppingCart,
    item: Package,
    payment: Wallet,
    party: Users,
    purchase: ShoppingBag,
  };

  return icons[type] || Activity;
}

// =====================================================
// REUSABLE SECTION HEADING
// =====================================================

function SectionHeading({ title, description, icon: Icon, action }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
            <Icon size={17} />
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>

          {description && (
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}

// =====================================================
// KPI CARD
// =====================================================

function StatCard({
  label,
  value,
  icon: Icon,
  description,
  iconColor = "text-slate-600",
  iconBg = "bg-slate-50",
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{label}</p>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg} ${iconColor}`}
        >
          <Icon size={18} />
        </div>
      </div>

      <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-slate-800">
        {formatNumber(value)}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

// =====================================================
// MONEY SUMMARY CARD
// =====================================================

function MoneyCard({ title, amount, description, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${color.bg}`}
        >
          <Icon size={17} className={color.text} />
        </div>

        <span className="text-xs font-medium text-slate-500">{title}</span>
      </div>

      <p className="mt-3 break-words text-xl font-semibold text-slate-800">
        {formatCurrency(amount)}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

// =====================================================
// VERIFICATION ITEM
// =====================================================

function VerificationItem({ label, verified }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>

      {verified ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <CheckCircle2 size={13} />
          Verified
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
          <XCircle size={13} />
          Pending
        </span>
      )}
    </div>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function UserOverview({ user = {} }) {
  // User details come from the existing User Details API.
  // Static business/activity/statistics data is illustrative.

  const userName = user.fullName || user.name || "Pankaj Sharma";
  const userEmail = user.email || "pankaj.sharma@example.com";
  const userPhone = user.phone || user.mobile || "+91 9876543210";
  const userId = user.id || user.userId || "USR-1001";
  const loginMethod = user.loginMethod || "Google";
  const accountStatus = user.status || "Active";
  const registrationDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "15 June 2026";

  const emailVerified = user.emailVerified ?? true;
  const phoneVerified = user.phoneVerified ?? true;
  const kycVerified = user.kycVerified ?? false;

  const stats = DEMO_STATS;

  const accountActive = String(accountStatus).toLowerCase() === "active";

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* =================================================
          USER PROFILE SUMMARY
      ================================================= */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg font-semibold text-slate-700 sm:h-16 sm:w-16">
              {getInitials(userName)}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-lg font-semibold text-slate-800">
                  {userName}
                </h2>

                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    accountActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {accountStatus}
                </span>
              </div>

              <p className="mt-1 break-all text-sm text-slate-500">
                {userEmail}
              </p>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Phone size={13} />
                  {userPhone}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays size={13} />
                  Joined {registrationDate}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:justify-end">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
              <ShieldCheck size={14} />
              {loginMethod} Login
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
              <FileText size={14} />
              {userId}
            </span>
          </div>
        </div>
      </section>

      {/* =================================================
          BUSINESS STATISTICS
      ================================================= */}

      <section>
        <SectionHeading
          title="Business Overview"
          description="Summary of businesses and their recorded operations"
          icon={Building2}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            label="Total Businesses"
            value={stats.businesses}
            icon={Building2}
            description="Businesses connected to this user"
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />

          <StatCard
            label="Total Sales"
            value={stats.sales}
            icon={ShoppingCart}
            description="Sales invoices created"
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
          />

          <StatCard
            label="Total Purchases"
            value={stats.purchases}
            icon={ShoppingBag}
            description="Purchase records created"
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
          />

          <StatCard
            label="Total Items"
            value={stats.items}
            icon={Package}
            description="Items created across businesses"
            iconColor="text-indigo-600"
            iconBg="bg-indigo-50"
          />

          <StatCard
            label="Total Parties"
            value={stats.parties}
            icon={Users}
            description="Customers and suppliers"
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
          />

          <StatCard
            label="Payment In Records"
            value={stats.paymentIn}
            icon={ArrowDownLeft}
            description="Incoming payment entries"
            iconColor="text-teal-600"
            iconBg="bg-teal-50"
          />
        </div>
      </section>

      {/* =================================================
          FINANCIAL SUMMARY
      ================================================= */}

      <section>
        <SectionHeading
          title="Financial Overview"
          description="Illustrative transaction totals across all businesses"
          icon={Wallet}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MoneyCard
            title="Total Sales Amount"
            amount={stats.totalSalesAmount}
            description="Recorded sales value"
            icon={ShoppingCart}
            color={{
              bg: "bg-emerald-50",
              text: "text-emerald-600",
            }}
          />

          <MoneyCard
            title="Total Purchase Amount"
            amount={stats.totalPurchaseAmount}
            description="Recorded purchase value"
            icon={ShoppingBag}
            color={{
              bg: "bg-violet-50",
              text: "text-violet-600",
            }}
          />

          <MoneyCard
            title="Payment In"
            amount={stats.totalPaymentIn}
            description={`${stats.paymentIn} incoming payment records`}
            icon={ArrowDownLeft}
            color={{
              bg: "bg-teal-50",
              text: "text-teal-600",
            }}
          />

          <MoneyCard
            title="Payment Out"
            amount={stats.totalPaymentOut}
            description={`${stats.paymentOut} outgoing payment records`}
            icon={ArrowUpRight}
            color={{
              bg: "bg-amber-50",
              text: "text-amber-600",
            }}
          />
        </div>
      </section>

      {/* =================================================
          VERIFICATION AND ACCOUNT INFORMATION
      ================================================= */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Verification Status"
            description="User identity and contact verification"
            icon={ShieldCheck}
          />

          <VerificationItem
            label="Email Verification"
            verified={emailVerified}
          />

          <VerificationItem
            label="Mobile Verification"
            verified={phoneVerified}
          />

          <VerificationItem label="KYC Verification" verified={kycVerified} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Account Information"
            description="Basic account details"
            icon={FileText}
          />

          <div className="space-y-0">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <Mail size={14} />
                Email Address
              </span>

              <span className="max-w-[60%] break-all text-right text-xs font-medium text-slate-700">
                {userEmail}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <Phone size={14} />
                Mobile Number
              </span>

              <span className="text-xs font-medium text-slate-700">
                {userPhone}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={14} />
                Login Method
              </span>

              <span className="text-xs font-medium text-slate-700">
                {loginMethod}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays size={14} />
                Registration Date
              </span>

              <span className="text-xs font-medium text-slate-700">
                {registrationDate}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={14} />
                Account Status
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  accountActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {accountStatus}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* =================================================
          BUSINESS-WISE SUMMARY
      ================================================= */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="p-4 sm:p-5">
          <SectionHeading
            title="Business Summary"
            description="Overview of businesses connected to this user"
            icon={Building2}
            action={
              <span className="text-xs text-slate-500">
                {DEMO_BUSINESSES.length} businesses
              </span>
            }
          />
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50">
                {[
                  "#",
                  "Business Details",
                  "Sales",
                  "Purchases",
                  "Items",
                  "Parties",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {DEMO_BUSINESSES.map((business, index) => (
                <tr
                  key={business.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                >
                  <td className="px-4 py-4 text-xs text-slate-500">
                    {index + 1}
                  </td>

                  <td className="px-4 py-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {business.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {business.email}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      {business.category}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.sales)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.purchases)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.items)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.parties)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        business.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {business.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <p className="text-xs text-slate-400">
            Business-wise figures are illustrative demo values.
          </p>
        </div>
      </section>

      {/* =================================================
          RECENT ACTIVITY AND LOGIN ACTIVITY
      ================================================= */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Recent Activities */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Recent Activities"
            description="Latest business operations"
            icon={Activity}
            action={
              <span className="text-xs text-slate-400">Demo records</span>
            }
          />

          <div className="space-y-4">
            {DEMO_ACTIVITIES.map((activity) => {
              const Icon = getActivityIcon(activity.type);

              return (
                <div key={activity.id} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                    <Icon size={16} />
                  </div>

                  <div className="min-w-0 flex-1 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        {activity.title}
                      </p>

                      <CheckCircle2
                        size={15}
                        className="shrink-0 text-emerald-600"
                      />
                    </div>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {activity.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xs text-slate-400">
                        {activity.business}
                      </span>

                      <span className="text-xs text-slate-400">
                        {activity.time}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Authentication */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <SectionHeading
            title="Recent Login Activity"
            description="Latest authentication attempts"
            icon={LockKeyhole}
            action={
              <span className="text-xs text-slate-400">Demo records</span>
            }
          />

          <div className="space-y-4">
            {DEMO_LOGINS.map((login) => {
              const DeviceIcon =
                login.device === "Android" || login.device === "iPhone"
                  ? Smartphone
                  : Laptop;

              return (
                <div
                  key={login.id}
                  className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                    <DeviceIcon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {login.method} Login
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {login.device} · {login.date}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      login.status === "Success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {login.status}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
