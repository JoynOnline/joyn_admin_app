import {
  Download,
  X,
  Store,
  Activity,
  Receipt,
  ShoppingBag,
  Package,
  Users,
  CreditCard,
  UserRound,
  Phone,
  Mail,
  ShieldCheck,
  CalendarDays,
  MapPin,
  Smartphone,
  Cloud,
} from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";

import { api } from "../../../api";
import { csvSafe, fmtDT, phoneText } from "../../../lib";
import { Loading, useApi } from "../../ui";
import LoadError from "../LoadError";

const SORT_OPTIONS = [
  { value: "name", label: "Business name" },
  { value: "sales", label: "Sales" },
  { value: "purchases", label: "Purchases" },
  { value: "parties", label: "Parties" },
  { value: "items", label: "Items" },
  { value: "createdAt", label: "Created date" },
];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function csvCell(value) {
  return `"${String(csvSafe(value) ?? "").replace(/"/g, '""')}"`;
}

function exportCsv(rows) {
  const headers = [
    "Business Name",
    "Email",
    "Sales",
    "Purchases",
    "Parties",
    "Items",
    "Created Date",
  ];

  const lines = [
    headers.map(csvCell).join(","),
    ...rows.map((business) =>
      [
        business.name,
        business.email,
        business.counts.sales,
        business.counts.purchases,
        business.counts.parties,
        business.counts.items,
        formatDate(business.createdAt),
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "user-businesses.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// Authentication-style detail rows: one detail per line.
function DetailRow({ label, value }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0 last:pb-0">
      <span className="shrink-0 text-sm text-slate-500">{label}</span>
      <span className="min-w-0 break-words text-right text-sm font-medium text-slate-700">
        {value || "—"}
      </span>
    </div>
  );
}

function DetailSection({ title, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3">
        <Icon size={17} className="text-slate-500" />
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="px-5 py-1">{children}</div>
    </section>
  );
}

function BusinessDetailsModal({ business, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [business, onClose]);

  // The list has the counts; owner, team and backup details load when the popup opens.
  const [details, reload, error] = useApi(
    () => api.business(business.id),
    [business.id],
  );
  const owner = details?.owner || {};
  const team = details?.team || [];
  const backup = details?.backup;
  const blocked = business.status === "BLOCKED";

  const usage = [
    { label: "Sale invoices", value: business.counts.sales, icon: Receipt },
    {
      label: "Purchase bills",
      value: business.counts.purchases,
      icon: ShoppingBag,
    },
    { label: "Items", value: business.counts.items, icon: Package },
    { label: "Parties", value: business.counts.parties, icon: Users },
    {
      label: "Team",
      value: business.counts.team,
      icon: UserRound,
    },
    { label: "Payments", value: business.counts.payments, icon: CreditCard },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="business-detail-title"
        className="flex w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        style={{
          height: "min(780px, calc(100vh - 24px))",
          maxHeight: "calc(100dvh - 24px)",
        }}
      >
        {/* Fixed modal header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="business-detail-title"
              className="text-lg font-semibold text-slate-800"
            >
              Business Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete business information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close business details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white px-4 py-4 sm:px-6">
          {/* Business identity */}
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="break-words text-base font-semibold text-slate-900">
                  {business.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {[
                    business.category,
                    business.businessType,
                    business.city,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Business ID: {business.id || "—"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  blocked
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {blocked ? "Blocked" : "Active"}
              </span>
            </div>
          </div>

          {/* Usage: only section with side-by-side boxes */}
          <section className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
              <Activity size={17} className="text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-800">Usage</h3>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 sm:gap-2.5 sm:p-4">
              {usage.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="min-w-0 rounded-lg border border-slate-200 px-2.5 py-2.5 sm:px-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                      {label}
                    </p>
                    <Icon size={14} className="shrink-0 text-slate-400" />
                  </div>
                  <p className="mt-1.5 text-lg font-semibold leading-tight tabular-nums text-slate-800 sm:text-xl">
                    {Number(value ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {error ? (
            <LoadError what="business details" error={error} retry={reload} />
          ) : !details ? (
            <Loading />
          ) : (
            <>
          {/* Owner: one row per detail */}
          <div className="mb-4">
            <DetailSection title="Owner" icon={UserRound}>
              <DetailRow label="Name" value={owner.name} />
              <DetailRow label="Phone" value={phoneText(owner.phone)} />
              <DetailRow
                label="Email"
                value={owner.email}
              />
              <DetailRow
                label="Account verified"
                value={owner.verified ? "Yes" : "No"}
              />
              <DetailRow
                label="Account created"
                value={formatDate(owner.joined)}
              />
              <DetailRow
                label="Device"
                value={owner.pushDevice ? "Registered" : "Not registered"}
              />
            </DetailSection>
          </div>

          {/* Business: one row per detail */}
          <div className="mb-4">
            <DetailSection title="Business" icon={Store}>
              <DetailRow label="GST number" value={details.gst} />
              <DetailRow
                label="Business phone"
                value={phoneText(details.phone)}
              />
              <DetailRow
                label="Address"
                value={details.address || details.city}
              />
              <DetailRow
                label="Joined"
                value={formatDate(details.joined)}
              />
              <DetailRow
                label="Last business activity"
                value={details.lastActive ? fmtDT(details.lastActive) : "No activity yet"}
              />
            </DetailSection>
          </div>

          {/* Team members */}
          <div className="mb-4">
            <DetailSection title={`Team members (${team.length})`} icon={Users}>
              {team.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {team.map((member, index) => (
                    <div
                      key={member.id || `${member.name}-${index}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                          {member.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div className="min-w-0">
                          <p className="break-words text-sm font-medium text-slate-800">
                            {member.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {member.role || "Team member"}
                          </p>
                        </div>
                      </div>
                      <p className="shrink-0 text-right text-xs text-slate-500">
                        {phoneText(member.phone)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-4 text-sm text-slate-500">
                  No team members added.
                </div>
              )}
            </DetailSection>
          </div>

          {/* Cloud backup */}
          <DetailSection title="Cloud backup" icon={Cloud}>
            {backup?.count ? (
              <>
                <DetailRow label="Backups" value={String(backup.count)} />
                <DetailRow label="Last backup" value={fmtDT(backup.lastAt)} />
                <DetailRow
                  label="Total size"
                  value={`${(backup.bytes / 1048576).toFixed(1)} MB`}
                />
                <DetailRow label="Last device" value={backup.lastDevice} />
              </>
            ) : (
              <div className="py-4 text-sm text-slate-500">No backups yet.</div>
            )}
          </DetailSection>
            </>
          )}
        </div>

        {/* Fixed modal footer */}
        <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function BusinessTable({
  businesses,
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [sortOpen, setSortOpen] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const sortRef = useRef(null);

  useEffect(() => {
    if (!sortOpen) return;

    const handleOutsideClick = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setSortOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSortOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [sortOpen]);

  const records = Array.isArray(businesses) ? businesses : [];

  const visibleBusinesses = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = records.filter((business) => {
      const name = String(business.name ?? "").toLowerCase();
      const email = String(business.email ?? "").toLowerCase();
      return name.includes(query) || email.includes(query);
    });

    return [...filtered].sort((a, b) => {
      let result = 0;

      if (sortBy === "name") {
        result = String(a.name ?? "").localeCompare(String(b.name ?? ""));
      } else if (sortBy === "createdAt") {
        result =
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime();
      } else {
        result = a.counts[sortBy] - b.counts[sortBy];
      }

      return sortDir === "asc" ? result : -result;
    });
  }, [records, search, sortBy, sortDir]);

  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label ??
    "Created date";

  const handleViewBusiness = (business) => {
    setSelectedBusiness(business);
  };

  const closeBusinessModal = () => {
    setSelectedBusiness(null);
  };

  return (
    <>
      <section className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Existing toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Search businesses</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by business name or email"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </label>

            <button
              type="button"
              onClick={() => exportCsv(visibleBusinesses)}
              disabled={!visibleBusinesses.length}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              title="Export CSV"
            >
              <Download size={16} />
              <span className="hidden lg:inline">Export CSV</span>
            </button>

            <div className="relative" ref={sortRef}>
              <button
                type="button"
                aria-expanded={sortOpen}
                onClick={() => setSortOpen((open) => !open)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="text-base">↕</span>
                <span>Sort</span>
              </button>

              {sortOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_35px_rgba(0,0,0,0.14)]">
                  <div className="px-4 pb-2 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Sort Businesses
                    </p>
                  </div>

                  <div className="space-y-1 px-2 pb-2">
                    {SORT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setSortBy(option.value)}
                        className={`!flex !w-full !items-center !justify-between !rounded-lg !border-0 !px-3 !py-2.5 !text-left !text-sm !transition ${
                          sortBy === option.value
                            ? "!bg-slate-100 !font-semibold !text-slate-900"
                            : "!bg-white !font-normal !text-slate-600 hover:!bg-slate-50"
                        }`}
                      >
                        <span>{option.label}</span>

                        {sortBy === option.value && (
                          <span className="text-sm font-bold text-slate-800">
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mx-3 border-t border-slate-100" />

                  <div className="grid grid-cols-2 gap-2 p-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSortDir("asc");
                        setSortOpen(false);
                      }}
                      className={`!flex !items-center !justify-center !gap-1 !rounded-lg !border !px-2 !py-2.5 !text-xs !font-semibold !transition ${
                        sortDir === "asc"
                          ? "!border-slate-800 !bg-slate-900 !text-white"
                          : "!border-slate-200 !bg-white !text-slate-600 hover:!bg-slate-50"
                      }`}
                    >
                      <span>↑</span>
                      Ascending
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSortDir("desc");
                        setSortOpen(false);
                      }}
                      className={`!flex !items-center !justify-center !gap-1 !rounded-lg !border !px-2 !py-2.5 !text-xs !font-semibold !transition ${
                        sortDir === "desc"
                          ? "!border-slate-800 !bg-slate-900 !text-white"
                          : "!border-slate-200 !bg-white !text-slate-600 hover:!bg-slate-50"
                      }`}
                    >
                      <span>↓</span>
                      Descending
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Existing responsive table structure */}
        {visibleBusinesses.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold text-slate-500">
                  {[
                    "#",
                    "Business Details",
                    "Sales",
                    "Purchases",
                    "Parties",
                    "Items",
                    "Created Date",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap border-b border-slate-200 px-4 py-3"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleBusinesses.map((business, index) => (
                  <tr
                    key={business.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
                      {index + 1}
                    </td>

                    <td className="min-w-[220px] px-4 py-4">
                      <div className="font-semibold text-slate-800">
                        {business.name}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {business.email || "No email"}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {business.counts.sales}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {business.counts.purchases}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {business.counts.parties}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-700">
                      {business.counts.items}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
                      {formatDate(business.createdAt)}
                    </td>

                    {/* Centered View button under Actions */}
                    <td className="whitespace-nowrap px-4 py-4 text-center align-middle">
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleViewBusiness(business)}
                          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <h4 className="text-sm font-semibold text-slate-800">
              {records.length ? "No matching businesses" : "No businesses yet"}
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              {records.length
                ? "Try changing your search."
                : "This user has not created any businesses yet."}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-1 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing {visibleBusinesses.length} of {records.length} businesses
          </span>
          <span>
            Sorted by {sortLabel} ·{" "}
            {sortDir === "asc" ? "Ascending" : "Descending"}
          </span>
        </div>
      </section>

      {selectedBusiness && (
        <BusinessDetailsModal
          business={selectedBusiness}
          onClose={closeBusinessModal}
        />
      )}
    </>
  );
}
