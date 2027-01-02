import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Btn, Icon, useAct } from "../../components/ui";
import UserStatsCards from "../../components/users/UserStatsCards";
import UsersTable from "../../components/users/UsersTable";
import { useUsers } from "../../hooks/useUsers";
import { useDebounced } from "../../hooks/useDebounced";
import { fetchAll, listUsers } from "../../services/userService";
import { csvSafe, downloadCsv, fmtDMY } from "../../lib";
import "../../users.css";

const initial = {
  q: "",
  status: "All",
  registeredDate: "All",
  registeredDateFrom: "",
  registeredDateTo: "",
  businesses: "All",
  loginMethod: "All",
  emailVerification: "All",
  mobileVerification: "All",
  lastActive: "All",
  page: 1,
  limit: 8,
  sortBy: "registeredAt",
  sortDir: "desc",
};

const filterFields = [
  {
    key: "status",
    label: "Account Status",
    options: ["All", "Active", "Inactive"],
  },
  {
    key: "businesses",
    label: "Business Status",
    options: ["All", "Has Business", "No Business"],
  },
  {
    key: "loginMethod",
    label: "Login Method",
    options: ["All", "Google", "Phone"],
  },
  {
    key: "emailVerification",
    label: "Email Verification",
    options: ["All", "Verified", "Unverified"],
  },
  {
    key: "mobileVerification",
    label: "Mobile Verification",
    options: ["All", "Verified", "Unverified"],
  },
  {
    key: "lastActive",
    label: "Last Active",
    options: ["All", "Today", "Last 7 Days", "Last 30 Days", "Never Active"],
  },
  {
    key: "registeredDate",
    label: "Registration Date",
    options: ["All", "Today", "Last 7 Days", "Last 30 Days", "Custom Range"],
  },
];

const sortOptions = [
  ["name", "Name"],
  ["registeredAt", "Registration date"],
  ["businesses", "Businesses"],
];

function FilterChoiceGroup({ label, options, value, onChange }) {
  return (
    <section className="users-filter-group">
      <h3>{label}</h3>
      <div className="users-filter-choices">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              className={`users-filter-choice${selected ? " selected" : ""}`}
              aria-pressed={selected}
              onClick={() => onChange(option)}
            >
              <span className="users-filter-check" aria-hidden="true">
                {selected ? "✓" : ""}
              </span>
              {option}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function UsersPage() {
  const [filters, setFilters] = useState(initial);
  const [draftFilters, setDraftFilters] = useState(initial);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortWrapRef = useRef(null);
  const act = useAct();
  const q = useDebounced(filters.q, 300);
  const [result, reload, error] = useUsers({ ...filters, q });

  useEffect(() => {
    if (filters.page !== 1) {
      setFilters((current) => ({ ...current, page: 1 }));
    }
  }, [
    filters.q,
    filters.status,
    filters.registeredDate,
    filters.registeredDateFrom,
    filters.registeredDateTo,
    filters.businesses,
    filters.loginMethod,
    filters.emailVerification,
    filters.mobileVerification,
    filters.lastActive,
  ]);

  useEffect(() => {
    if (!sortOpen) return undefined;

    const handlePointerDown = (event) => {
      if (
        sortWrapRef.current &&
        !sortWrapRef.current.contains(event.target)
      ) {
        setSortOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSortOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [sortOpen]);

  useEffect(() => {
    if (!filterOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setFilterOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filterOpen]);

  const setSearch = (value) => {
    setFilters((current) => ({ ...current, q: value, page: 1 }));
  };

  const setSort = (sortBy, sortDir) => {
    setFilters((current) => ({ ...current, sortBy, sortDir, page: 1 }));
    setSortOpen(false);
  };

  const openFilters = () => {
    setDraftFilters(filters);
    setSortOpen(false);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setFilters({ ...draftFilters, page: 1 });
    setFilterOpen(false);
  };

  const clearFilters = () => {
    const cleared = {
      ...initial,
      q: filters.q,
      sortBy: filters.sortBy,
      sortDir: filters.sortDir,
    };
    setFilters(cleared);
    setDraftFilters(cleared);
    setFilterOpen(false);
  };

  const activeFilterCount = [
    filters.status !== "All",
    filters.registeredDate !== "All",
    filters.businesses !== "All",
    filters.loginMethod !== "All",
    filters.emailVerification !== "All",
    filters.mobileVerification !== "All",
    filters.lastActive !== "All",
  ].filter(Boolean).length;

  const exportCsv = async () => {
    const rows = await fetchAll((paging) =>
      listUsers({ ...filters, ...paging }),
    );
    downloadCsv(
      "users.csv",
      [
        "User name",
        "Email",
        "Mobile number",
        "Businesses",
        "Registered date",
        "Account status",
        "Login method",
        "Email verified",
        "Mobile verified",
      ],
      rows.map((user) => [
        csvSafe(user.name),
        csvSafe(user.email),
        user.phone,
        user.businesses,
        fmtDMY(user.registeredAt),
        user.status,
        user.loginMethod,
        user.emailVerified ? "Yes" : "No",
        user.phoneVerified ? "Yes" : "No",
      ]),
    );
  };

  const filterModal = filterOpen
    ? createPortal(
        <div
          className="users-modal-layer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setFilterOpen(false);
          }}
        >
          <div
            className="users-modal-backdrop"
            aria-hidden="true"
            onMouseDown={() => setFilterOpen(false)}
          />
          <section
            className="users-filter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-filter-title"
          >
            <div className="users-drawer-head">
              <div>
                <h2 id="users-filter-title">Filter Users</h2>
                <p>Choose options to refine the users list.</p>
              </div>
              <button
                type="button"
                className="users-drawer-close"
                aria-label="Close filters"
                onClick={() => setFilterOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="users-drawer-body">
              <div className="users-drawer-fields">
                {filterFields.map(({ key, label, options }) => (
                  <FilterChoiceGroup
                    key={key}
                    label={label}
                    options={options}
                    value={draftFilters[key]}
                    onChange={(value) =>
                      setDraftFilters((current) => ({
                        ...current,
                        [key]: value,
                        ...(key === "registeredDate" && value !== "Custom Range"
                          ? { registeredDateFrom: "", registeredDateTo: "" }
                          : {}),
                      }))
                    }
                  />
                ))}

                {draftFilters.registeredDate === "Custom Range" && (
                  <div className="users-date-range">
                    <label>
                      <span>From</span>
                      <input
                        type="date"
                        value={draftFilters.registeredDateFrom}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            registeredDateFrom: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      <span>To</span>
                      <input
                        type="date"
                        value={draftFilters.registeredDateTo}
                        min={draftFilters.registeredDateFrom || undefined}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            registeredDateTo: event.target.value,
                          }))
                        }
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="users-drawer-foot">
              <button
                type="button"
                className="users-clear"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
              <Btn p onClick={applyFilters}>
                Apply Filters
              </Btn>
            </div>
          </section>
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="users-page">
      <UserStatsCards summary={result?.summary} />

      <div className="users-toolbar">
        <label className="users-toolbar-search">
          <span className="sr-only">Search users</span>
          <input
            aria-label="Search users"
            placeholder="Search by name, email or mobile number"
            value={filters.q}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <button
          type="button"
          className={`users-toolbar-btn${activeFilterCount ? " has-value" : ""}`}
          aria-haspopup="dialog"
          aria-expanded={filterOpen}
          onClick={openFilters}
        >
          <Icon name="sliders" size={17} />
          Filter{activeFilterCount ? ` (${activeFilterCount})` : ""}
        </button>

        <div className="users-sort-wrap" ref={sortWrapRef}>
          <button
            type="button"
            className={`users-toolbar-btn users-sort-btn${sortOpen ? " is-open" : ""}`}
            aria-label="Sort users"
            aria-expanded={sortOpen}
            onClick={() => {
              setSortOpen((open) => !open);
              setFilterOpen(false);
            }}
          >
            <Icon name="sort" size={18} />
            <span>Sort</span>
          </button>

          {sortOpen && (
            <div className="users-sort-menu" role="dialog" aria-label="Sort users">
              <strong>Sort by</strong>
              <div className="users-sort-fields">
                {sortOptions.map(([key, label]) => (
                  <button
                    type="button"
                    key={key}
                    className={filters.sortBy === key ? "active" : ""}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        sortBy: key,
                        page: 1,
                      }))
                    }
                  >
                    <span className="users-radio">
                      {filters.sortBy === key ? "✓" : ""}
                    </span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="users-sort-direction">
                <button
                  type="button"
                  className={filters.sortDir === "asc" ? "active" : ""}
                  onClick={() => setSort(filters.sortBy, "asc")}
                >
                  <span aria-hidden="true">↑</span>
                  Ascending
                </button>
                <button
                  type="button"
                  className={filters.sortDir === "desc" ? "active" : ""}
                  onClick={() => setSort(filters.sortBy, "desc")}
                >
                  <span aria-hidden="true">↓</span>
                  Descending
                </button>
              </div>
            </div>
          )}
        </div>

        <Btn onClick={() => act(exportCsv)}>Export CSV</Btn>
      </div>

      <UsersTable
        rows={result?.rows}
        loading={!result && !error}
        error={error}
        retry={reload}
        total={result?.total || 0}
        page={filters.page}
        limit={filters.limit}
        onPage={(page) => setFilters((current) => ({ ...current, page }))}
        onSort={setSort}
        sortBy={filters.sortBy}
        sortDir={filters.sortDir}
      />

      {filterModal}
    </div>
  );
}
