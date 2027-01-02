import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Download,
  Filter,
  Laptop,
  LockKeyhole,
  Monitor,
  Smartphone,
  ShieldCheck,
  ShieldAlert,
  X,
  Search,
} from "lucide-react";

import { useDebounced } from "../../../hooks/useDebounced";
import { csvSafe } from "../../../lib";
import { fetchAll, getUserLogins } from "../../../services/userService";
import { Loading, useAct, useApi } from "../../ui";
import LoadError from "../LoadError";
import Pager from "../Pager";

const PAGE = 20;
const EMPTY = {
  methods: [],
  status: "All",
  platform: "All",
  device: "All",
  from: "",
  to: "",
};

const METHOD_OPTIONS = ["Google", "Phone"];
const STATUS_OPTIONS = ["All", "Success", "Failed"];
const PLATFORM_OPTIONS = ["All", "Mobile App", "Web"];
const DEVICE_OPTIONS = [
  "All",
  "Android",
  "iPhone",
  "iPad",
  "Windows",
  "Mac",
  "Linux",
];

// =====================================================
// HELPERS
// =====================================================

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDateTime(date) {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

function getDeviceIcon(device) {
  if (device === "Android" || device === "iPhone" || device === "iPad") return Smartphone;
  if (device === "Windows" || device === "Mac") return Laptop;
  return Monitor;
}

function exportCSV(records) {
  const headers = [
    "Authentication ID",
    "Login Method",
    "Device",
    "Platform",
    "IP Address",
    "Date & Time",
    "Status",
    "Failure Reason",
  ];

  const escapeCSV = (value) => `"${String(csvSafe(value) ?? "").replace(/"/g, '""')}"`;

  const rows = records.map((record) => [
    record.id,
    record.method,
    record.device,
    record.platform,
    record.ip,
    formatDateTime(record.date),
    record.status,
    record.failureReason || "N/A",
  ]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "authentication-history.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// =====================================================
// REUSABLE STATUS BADGE
// =====================================================

function AuthStatus({ status }) {
  const success = status === "Success";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        success ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
      }`}
    >
      {success ? <CheckCircle2 size={13} /> : <CircleAlert size={13} />}
      {status}
    </span>
  );
}

// =====================================================
// DETAIL FIELD
// =====================================================

function DetailField({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-2 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="break-all text-sm font-medium text-slate-700 sm:text-right">
        {value || "N/A"}
      </span>
    </div>
  );
}

// =====================================================
// AUTHENTICATION DETAILS MODAL
// =====================================================

function AuthDetailsModal({ record, onClose }) {
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const DeviceIcon = getDeviceIcon(record.device);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-detail-title"
        className="flex max-h-[90vh] max-h-[90dvh] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3
              id="auth-detail-title"
              className="text-base font-semibold text-slate-800"
            >
              Authentication Details
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Complete login attempt information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-slate-600">
                <LockKeyhole size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {record.method} Login
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{record.id}</p>
              </div>
            </div>

            <AuthStatus status={record.status} />
          </div>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              Authentication Information
            </h4>

            <DetailField label="Authentication ID" value={record.id} />
            <DetailField label="Login Method" value={record.method} />
            <DetailField label="Date" value={formatDate(record.date)} />
            <DetailField label="Time" value={formatTime(record.date)} />
            <DetailField label="Status" value={record.status} />

            {record.status === "Failed" && (
              <DetailField
                label="Failure Reason"
                value={record.failureReason}
              />
            )}
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              Device Information
            </h4>

            <DetailField label="Device" value={record.device} />
            <DetailField label="Platform" value={record.platform} />
            <DetailField label="Operating System" value={record.os} />
            <DetailField label="Browser / App" value={record.browser} />
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-800">
              Network Information
            </h4>

            <DetailField label="IP Address" value={record.ip} />
          </section>

          <div className="rounded-lg border border-amber-100 bg-amber-50 p-3">
            <div className="flex gap-2">
              <ShieldAlert
                size={16}
                className="mt-0.5 shrink-0 text-amber-700"
              />
              <p className="text-xs leading-5 text-amber-800">
                Sensitive authentication credentials, OTPs and access tokens are
                intentionally not displayed.
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// =====================================================
// FILTER MODAL
// =====================================================

function AuthFilterModal({ filters, setFilters, onApply, onClear, onClose }) {
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const toggleMethod = (method) => {
    setFilters((current) => ({
      ...current,
      methods: current.methods.includes(method)
        ? current.methods.filter((item) => item !== method)
        : [...current.methods, method],
    }));
  };

  const chipClass = (selected) =>
    `rounded-full border px-3 py-2 text-xs font-medium transition ${
      selected
        ? "border-slate-800 bg-slate-900 text-white"
        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
    }`;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-filter-title"
        className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3
              id="auth-filter-title"
              className="text-base font-semibold text-slate-800"
            >
              Filter Authentication
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Select the login records you want to view.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Login Method
            </h4>

            <div className="flex flex-wrap gap-2">
              {METHOD_OPTIONS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => toggleMethod(method)}
                  className={chipClass(filters.methods.includes(method))}
                >
                  {method}
                  {filters.methods.includes(method) && (
                    <Check size={12} className="ml-1 inline" />
                  )}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Authentication Status
            </h4>

            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      status,
                    }))
                  }
                  className={chipClass(filters.status === status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Platform
            </h4>

            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      platform,
                    }))
                  }
                  className={chipClass(filters.platform === platform)}
                >
                  {platform}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Device
            </h4>

            <div className="flex flex-wrap gap-2">
              {DEVICE_OPTIONS.map((device) => (
                <button
                  key={device}
                  type="button"
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      device,
                    }))
                  }
                  className={chipClass(filters.device === device)}
                >
                  {device}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Date Range
            </h4>

            <div className="grid grid-cols-2 gap-3">
              <label className="min-w-0 text-xs text-slate-500">
                From
                <input
                  type="date"
                  value={filters.from}
                  max={filters.to || undefined}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      from: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </label>

              <label className="min-w-0 text-xs text-slate-500">
                To
                <input
                  type="date"
                  value={filters.to}
                  min={filters.from || undefined}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      to: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </label>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            Clear Filters
          </button>

          <button
            type="button"
            onClick={onApply}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// =====================================================
// SORT POPUP
// =====================================================

function AuthSortPopup({ sortOrder, setSortOrder, onClose }) {
  const popupRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const options = [
    { value: "latest", label: "Latest First", icon: ArrowDown },
    { value: "oldest", label: "Oldest First", icon: ArrowUp },
  ];

  return (
    <div
      ref={popupRef}
      className="absolute right-0 top-[calc(100%+8px)] z-50 w-[220px] rounded-xl border border-slate-200 bg-white p-2 shadow-[0_12px_35px_rgba(0,0,0,0.14)]"
    >
      <p className="px-3 pb-2 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Sort Authentication
      </p>

      <div className="space-y-1">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = sortOrder === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setSortOrder(option.value);
                onClose();
              }}
              className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                selected
                  ? "border-slate-200 bg-slate-50 font-semibold text-slate-900"
                  : "border-transparent text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={16} />
              <span>{option.label}</span>

              {selected && (
                <CheckCircle2 size={15} className="ml-auto text-slate-700" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// =====================================================
// MAIN AUTHENTICATION HISTORY COMPONENT
// =====================================================

export default function AuthenticationHistory({ userId }) {
  const act = useAct();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [sortOrder, setSortOrder] = useState("latest");
  const [filters, setFilters] = useState(EMPTY);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY);

  const q = useDebounced(search, 300);
  const query = { ...appliedFilters, q, sort: sortOrder };
  const key = JSON.stringify(query);
  // A page number belongs to one search; any change to the search starts again at page 1.
  const [paging, setPaging] = useState({ key, page: 1 });
  const page = paging.key === key ? paging.page : 1;

  const [result, reload, error] = useApi(
    () => getUserLogins(userId, { ...query, page, limit: PAGE }),
    [userId, key, page],
  );

  if (error)
    return <LoadError what="login history" error={error} retry={reload} />;
  if (!result) return <Loading />;

  const { rows: records, total, summary } = result;
  const offset = (page - 1) * PAGE;
  const exportAll = async () =>
    exportCSV(await fetchAll((p) => getUserLogins(userId, { ...query, ...p })));

  const activeFilterCount =
    appliedFilters.methods.length +
    (appliedFilters.status !== "All" ? 1 : 0) +
    (appliedFilters.platform !== "All" ? 1 : 0) +
    (appliedFilters.device !== "All" ? 1 : 0) +
    (appliedFilters.from ? 1 : 0) +
    (appliedFilters.to ? 1 : 0);

  const clearFilters = () => {
    setFilters(EMPTY);
    setAppliedFilters(EMPTY);
    setFilterOpen(false);
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* =================================================
          DASHBOARD CARDS
      ================================================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Login Attempts
            </span>
            <Activity size={18} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-slate-800">
            {summary.total}
          </p>

          <p className="mt-1 text-xs text-slate-400">All recorded attempts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Successful Logins
            </span>
            <ShieldCheck size={18} className="text-emerald-600" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-slate-800">
            {summary.success}
          </p>

          <p className="mt-1 text-xs text-slate-400">Access granted</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Failed Attempts
            </span>
            <ShieldAlert size={18} className="text-red-500" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-slate-800">
            {summary.failed}
          </p>

          <p className="mt-1 text-xs text-slate-400">Access denied</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Last Successful Login
            </span>
            <Clock3 size={18} className="text-amber-600" />
          </div>

          <p className="mt-3 text-sm font-semibold text-slate-800">
            {summary.lastLogin ? formatDate(summary.lastLogin) : "N/A"}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {summary.lastLogin
              ? formatTime(summary.lastLogin)
              : "No successful login"}
          </p>
        </div>
      </div>

      {/* =================================================
          SEARCH / FILTER / SORT / EXPORT
      ================================================= */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 transition focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-100">
          <Search size={17} className="shrink-0 text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search method, device or IP..."
            className="!h-full !w-full !min-w-0 !border-0 !bg-transparent !p-0 !text-sm !text-slate-700 !outline-none !shadow-none placeholder:!text-slate-400 focus:!border-0 focus:!outline-none focus:!ring-0"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFilters({
                ...appliedFilters,
                methods: [...appliedFilters.methods],
              });
              setFilterOpen(true);
              setSortOpen(false);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Filter size={16} />
            <span>Filter</span>

            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-[11px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((value) => !value)}
              className={`inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${
                sortOpen
                  ? "border-slate-400 bg-slate-50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <ArrowUpDown size={16} />
              <span>Sort</span>
            </button>

            {sortOpen && (
              <AuthSortPopup
                sortOrder={sortOrder}
                setSortOrder={setSortOrder}
                onClose={() => setSortOpen(false)}
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => act(exportAll)}
            disabled={!total}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            title="Export CSV"
          >
            <Download size={16} />
            <span className="hidden lg:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {/* =================================================
          ACTIVE FILTER CHIPS
      ================================================= */}

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Active filters:</span>

          {appliedFilters.methods.map((method) => (
            <span
              key={method}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
            >
              {method}
            </span>
          ))}

          {appliedFilters.status !== "All" && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              {appliedFilters.status}
            </span>
          )}

          {appliedFilters.platform !== "All" && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              {appliedFilters.platform}
            </span>
          )}

          {appliedFilters.device !== "All" && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              {appliedFilters.device}
            </span>
          )}

          {appliedFilters.from && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              From: {appliedFilters.from}
            </span>
          )}

          {appliedFilters.to && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              To: {appliedFilters.to}
            </span>
          )}

          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900"
          >
            Clear all
          </button>
        </div>
      )}

      {/* =================================================
          AUTHENTICATION HISTORY TABLE
      ================================================= */}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2">
            <LockKeyhole size={18} className="text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-800">
              Authentication History
            </h3>
          </div>

          <span className="text-xs text-slate-500">
            {total} records
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden w-full overflow-x-auto md:block">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {[
                  "#",
                  "Login Method",
                  "Device",
                  "Platform",
                  "IP Address",
                  "Date & Time",
                  "Status",
                  "Action",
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
              {records.map((record, index) => {
                const DeviceIcon = getDeviceIcon(record.device);

                return (
                  <tr
                    key={record.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50/70 last:border-0"
                  >
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {offset + index + 1}
                    </td>

                    <td className="px-4 py-4">
                      <span className="text-sm font-medium text-slate-800">
                        {record.method}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <DeviceIcon size={15} className="text-slate-400" />
                        {record.device || "Unknown"}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {record.platform || "Unknown"}
                    </td>

                    <td className="px-4 py-4 font-mono text-xs text-slate-600">
                      {record.ip || "-"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="text-xs font-medium text-slate-700">
                        {formatDate(record.date)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatTime(record.date)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <AuthStatus status={record.status} />
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(record)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 p-3 md:hidden">
          {records.map((record, index) => {
            const DeviceIcon = getDeviceIcon(record.device);

            return (
              <div
                key={record.id}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-xs text-slate-400">#{offset + index + 1}</span>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        {record.method} Login
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {record.id}
                      </p>
                    </div>
                  </div>

                  <AuthStatus status={record.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-xs text-slate-400">Device</p>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <DeviceIcon size={14} />
                      {record.device || "Unknown"}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Platform</p>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {record.platform || "Unknown"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">IP Address</p>
                    <p className="mt-1 break-all font-mono text-xs font-medium text-slate-700">
                      {record.ip || "-"}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-400">Login Date & Time</p>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatDateTime(record.date)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRecord(record)}
                  className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View Details
                  <ChevronDown size={14} />
                </button>
              </div>
            );
          })}
        </div>

        {records.length === 0 && (
          <div className="py-12 text-center">
            <LockKeyhole size={25} className="mx-auto text-slate-300" />

            <h4 className="mt-3 text-sm font-semibold text-slate-800">
              No authentication records found
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              {summary.total
                ? "Try changing your search or filters."
                : "Logins are recorded from the day this feature went live."}
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                clearFilters();
              }}
              className="mt-3 text-xs font-semibold text-slate-700 underline underline-offset-2"
            >
              Reset search and filters
            </button>
          </div>
        )}
      </div>

      <Pager
        page={page}
        limit={PAGE}
        total={total}
        onPage={(next) => setPaging({ key, page: next })}
      />

      {/* =================================================
          MODALS
      ================================================= */}

      {filterOpen && (
        <AuthFilterModal
          filters={filters}
          setFilters={setFilters}
          onClose={() => setFilterOpen(false)}
          onApply={() => {
            setAppliedFilters({
              ...filters,
              methods: [...filters.methods],
            });
            setFilterOpen(false);
          }}
          onClear={clearFilters}
        />
      )}

      {selectedRecord && (
        <AuthDetailsModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
}
