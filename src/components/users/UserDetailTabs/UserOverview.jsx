import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileText,
  Mail,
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

import { fmtDMY, fmtDT, phoneText } from "../../../lib";
import { Loading } from "../../ui";
import LoadError from "../LoadError";

// =====================================================
// HELPERS
// =====================================================

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function getInitials(name) {
  return (name || "?")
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
          Unverified
        </span>
      )}
    </div>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function UserOverview({
  user,
  businesses,
  businessesError,
  retryBusinesses,
}) {
  const { stats, recentActivity, recentLogins, loginMethod } = user;
  const userName = user.name || "Unnamed user";
  const userEmail = user.email || "No email";
  const userPhone = phoneText(user.phone);
  const accountActive = user.status === "ACTIVE";
  const accountStatus = accountActive ? "Active" : "Inactive";
  const registrationDate = fmtDMY(user.registeredAt);

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* =================================================
          USER PROFILE SUMMARY
      ================================================= */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg font-semibold text-slate-700 sm:h-16 sm:w-16">
              {getInitials(user.name)}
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
              {user.id}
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
            value={stats.paymentsIn}
            icon={ArrowDownLeft}
            description="Incoming payment entries"
            iconColor="text-teal-600"
            iconBg="bg-teal-50"
          />

          <StatCard
            label="Payment Out Records"
            value={stats.paymentsOut}
            icon={ArrowUpRight}
            description="Outgoing payment entries"
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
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
            verified={user.emailVerified}
          />

          <VerificationItem
            label="Mobile Verification"
            verified={user.phoneVerified}
          />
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
                {formatNumber(stats.businesses)} businesses
              </span>
            }
          />
        </div>

        {businessesError ? (
          <LoadError
            what="businesses"
            error={businessesError}
            retry={retryBusinesses}
          />
        ) : !businesses ? (
          <div className="px-5 pb-5">
            <Loading />
          </div>
        ) : !businesses.length ? (
          <p className="px-5 pb-5 text-sm text-slate-500">
            This user has not created any businesses yet.
          </p>
        ) : (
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
              {businesses.map((business, index) => (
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
                      {business.email || "No email"}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      {business.category}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.counts.sales)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.counts.purchases)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.counts.items)}
                  </td>

                  <td className="px-4 py-4 text-sm text-slate-700">
                    {formatNumber(business.counts.parties)}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        business.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {business.status === "ACTIVE" ? "Active" : "Blocked"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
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
          />

          <div className="space-y-4">
            {!recentActivity.length && (
              <p className="text-sm text-slate-500">No activity yet.</p>
            )}
            {recentActivity.map((activity) => {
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
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xs text-slate-400">
                        {activity.business}
                      </span>

                      <span className="text-xs text-slate-400">
                        {fmtDT(activity.date)}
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
          />

          <div className="space-y-4">
            {!recentLogins.length && (
              <p className="text-sm text-slate-500">No logins recorded yet.</p>
            )}
            {recentLogins.map((login) => {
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
                      {login.device || "Unknown device"} · {fmtDT(login.date)}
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
