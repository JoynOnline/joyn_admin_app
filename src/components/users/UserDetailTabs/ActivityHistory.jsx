import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Banknote,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  History,
  ShoppingBag,
  ShoppingCart,
  Search,
  Users,
  X,
} from "lucide-react";

import { useDebounced } from "../../../hooks/useDebounced";
import { csvSafe } from "../../../lib";
import { fetchAll, getUserActivity } from "../../../services/userService";
import { Loading, useAct, useApi } from "../../ui";
import LoadError from "../LoadError";
import Pager from "../Pager";

const PAGE = 20;
const EMPTY = { types: [], businessId: "", from: "", to: "" };

// --------------------------------------------------
// ACTIVITY CONFIGURATION
// --------------------------------------------------

const ACTIVITY_CONFIG = {
  sale: {
    label: "Sales",
    icon: ShoppingCart,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
  },
  purchase: {
    label: "Purchases",
    icon: ShoppingBag,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
  },
  payment: {
    label: "Payments",
    icon: Banknote,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
  },
  team: {
    label: "Team",
    icon: Users,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  other: {
    label: "Other",
    icon: Activity,
    color: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-200",
  },
};

// --------------------------------------------------
// DATE HELPERS
// --------------------------------------------------

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDateGroup(date) {
  const activityDate = new Date(date);
  const today = new Date();

  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const startOfActivity = new Date(
    activityDate.getFullYear(),
    activityDate.getMonth(),
    activityDate.getDate(),
  );

  const difference = Math.round((startOfToday - startOfActivity) / 86400000);

  if (difference === 0) return "Today";
  if (difference === 1) return "Yesterday";

  return formatDate(date);
}

// --------------------------------------------------
// CSV EXPORT
// --------------------------------------------------

function exportCSV(activities) {
  const headers = [
    "Activity ID",
    "Activity",
    "Business",
    "Category",
    "Date",
  ];

  const escapeCSV = (value) => `"${String(csvSafe(value) ?? "").replace(/"/g, '""')}"`;

  const rows = activities.map((activity) => [
    activity.id,
    activity.title,
    activity.business || "N/A",
    ACTIVITY_CONFIG[activity.type]?.label || activity.type,
    `${formatDate(activity.date)} ${formatTime(activity.date)}`,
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
  link.download = "user-activity-history.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// --------------------------------------------------
// SINGLE TIMELINE ACTIVITY
// --------------------------------------------------

function ActivityItem({ activity }) {
  const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG.other;

  const Icon = config.icon;

  return (
    <div className="relative flex gap-3 sm:gap-4">
      {/* Timeline Icon */}
      <div className="relative z-10 shrink-0">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border ${config.border} ${config.bg}`}
        >
          <Icon size={18} className={config.color} />
        </div>
      </div>

      {/* Activity Card */}
      <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-slate-800">
              {activity.title}
            </h4>
          </div>
        </div>

        {/* Activity Metadata */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock3 size={14} />
            {formatTime(activity.date)}
          </span>

          {activity.business && (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
              <Building2 size={14} />

              <span className="truncate">{activity.business}</span>
            </span>
          )}

          <span className="ml-auto text-xs font-medium text-slate-500">
            {config.label}
          </span>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// FILTER MODAL
// Rendered through document.body to avoid parent
// overflow, transform and stacking-context issues.
// --------------------------------------------------

function FilterModal({
  filters,
  setFilters,
  businesses,
  onApply,
  onClear,
  onClose,
}) {
  const toggleType = (type) => {
    setFilters((current) => ({
      ...current,
      types: current.types.includes(type)
        ? current.types.filter((item) => item !== type)
        : [...current.types, type],
    }));
  };

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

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
        aria-labelledby="activity-filter-title"
        className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3
              id="activity-filter-title"
              className="text-base font-semibold text-slate-800"
            >
              Filter Activities
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Select the activities you want to view.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="space-y-4 px-5 py-4">
          {/* Activity Type */}
          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Activity Type
            </h4>

            <div className="flex flex-wrap gap-2">
              {Object.entries(ACTIVITY_CONFIG).map(([type, config]) => {
                const Icon = config.icon;
                const selected = filters.types.includes(type);

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? "border-slate-800 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={14} />
                    {config.label}

                    {selected && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Business */}
          <section>
            <h4 className="mb-2 text-sm font-semibold text-slate-700">
              Business
            </h4>

            <div className="flex flex-wrap gap-2">
              {businesses.map((business) => {
                const selected = filters.businessId === business.id;

                return (
                  <button
                    key={business.id}
                    type="button"
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        businessId: selected ? "" : business.id,
                      }))
                    }
                    className={`rounded-full border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? "border-slate-800 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {business.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Date Range */}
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

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3">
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
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// --------------------------------------------------
// SORT POPUP
// --------------------------------------------------

function SortPopup({ sortOrder, setSortOrder, onClose }) {
  const sortRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const options = [
    {
      value: "latest",
      label: "Latest First",
      icon: ArrowDown,
    },
    {
      value: "oldest",
      label: "Oldest First",
      icon: ArrowUp,
    },
  ];

  return (
    <div
      ref={sortRef}
      className="absolute right-0 top-[calc(100%+8px)] z-50 w-[220px] rounded-xl border border-slate-200 bg-white p-2 shadow-[0_12px_35px_rgba(0,0,0,0.14)]"
    >
      <p className="px-3 pb-2 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Sort Activities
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
                  : "border-transparent bg-white text-slate-600 hover:bg-slate-50"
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

// --------------------------------------------------
// MAIN ACTIVITY HISTORY
// --------------------------------------------------

export default function ActivityHistory({ userId }) {
  const act = useAct();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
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
    () => getUserActivity(userId, { ...query, page, limit: PAGE }),
    [userId, key, page],
  );

  const groupedActivities = useMemo(
    () =>
      (result?.rows || []).reduce((groups, activity) => {
        const group = getDateGroup(activity.date);
        (groups[group] ||= []).push(activity);
        return groups;
      }, {}),
    [result],
  );

  if (error)
    return <LoadError what="activity history" error={error} retry={reload} />;
  if (!result) return <Loading />;

  const { total, summary, businesses } = result;
  const activeFilterCount =
    appliedFilters.types.length +
    (appliedFilters.businessId ? 1 : 0) +
    (appliedFilters.from ? 1 : 0) +
    (appliedFilters.to ? 1 : 0);

  const exportAll = async () =>
    exportCSV(
      await fetchAll((p) => getUserActivity(userId, { ...query, ...p })),
    );

  const closeSort = () => setSortOpen(false);

  const clearFilters = () => {
    setFilters(EMPTY);
    setAppliedFilters(EMPTY);
    setFilterOpen(false);
  };

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total Activities
            </span>

            <Activity size={18} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-slate-800">
            {summary.total}
          </p>

          <p className="mt-1 text-xs text-slate-400">All recorded activities</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Today's Activities
            </span>

            <CalendarDays size={18} className="text-emerald-600" />
          </div>

          <p className="mt-3 text-2xl font-semibold text-slate-800">
            {summary.today}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Activities recorded today
          </p>
        </div>
      </div>

      {/* SEARCH AND ACTIONS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search: icon and input are separate flex children */}
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 transition focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-100">
          <Search size={17} className="shrink-0 text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search activity or business..."
            className="!h-full !w-full !min-w-0 !border-0 !bg-transparent !p-0 !text-sm !text-slate-700 !outline-none !shadow-none placeholder:!text-slate-400 focus:!border-0 focus:!outline-none focus:!ring-0"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter and Sort */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFilters({
                ...appliedFilters,
                types: [...appliedFilters.types],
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

          {/* Sort Button and Anchored Popup */}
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
              <SortPopup
                sortOrder={sortOrder}
                setSortOrder={setSortOrder}
                onClose={closeSort}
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

      {/* ACTIVE FILTER SUMMARY */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Active filters:</span>

          {appliedFilters.types.map((type) => (
            <span
              key={type}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
            >
              {ACTIVITY_CONFIG[type].label}
            </span>
          ))}

          {appliedFilters.businessId && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
              {businesses.find((b) => b.id === appliedFilters.businessId)?.name}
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

      {/* ACTIVITY TIMELINE */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History size={18} className="text-slate-500" />

            <h3 className="text-sm font-semibold text-slate-800">
              Activity Timeline
            </h3>
          </div>

          <span className="text-xs text-slate-500">
            {total} records
          </span>
        </div>

        {Object.keys(groupedActivities).length > 0 ? (
          <div className="space-y-6">
            {Object.entries(groupedActivities).map(([date, items]) => (
              <section key={date}>
                {/* Compact Date Heading */}
                <div className="mb-4 flex items-center gap-3">
                  <div className="inline-flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                    <CalendarDays
                      size={14}
                      className="shrink-0 text-slate-500"
                    />

                    <h4 className="text-xs font-semibold text-slate-700">
                      {date}
                    </h4>
                  </div>

                  <span className="text-xs text-slate-400">
                    {items.length}{" "}
                    {items.length === 1 ? "activity" : "activities"}
                  </span>
                </div>

                {/* Vertical Connected Timeline */}
                <div className="relative space-y-4 pl-1">
                  {items.map((activity, index) => (
                    <div key={activity.id} className="relative">
                      {index !== items.length - 1 && (
                        <div className="absolute bottom-[-17px] left-[19px] top-10 w-px bg-slate-200" />
                      )}

                      <ActivityItem activity={activity} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
              <Search size={19} className="text-slate-400" />
            </div>

            <h4 className="mt-3 text-sm font-semibold text-slate-800">
              No activities found
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your search or filters.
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

      {/* FILTER MODAL */}
      {filterOpen && (
        <FilterModal
          filters={filters}
          setFilters={setFilters}
          businesses={businesses}
          onClose={() => setFilterOpen(false)}
          onApply={() => {
            setAppliedFilters({
              ...filters,
              types: [...filters.types],
            });

            setFilterOpen(false);
          }}
          onClear={clearFilters}
        />
      )}
    </div>
  );
}
