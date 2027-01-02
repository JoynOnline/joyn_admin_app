import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, Loading, Status } from "../ui";
import { fmtDMY, phoneText } from "../../lib";
import LoadError from "./LoadError";
import Pager from "./Pager";

const initials = (name) =>
  (name || "?")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const n = (value) => Number(value || 0).toLocaleString("en-IN");

function Actions({ user }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="users-actions">
      <button
        className="users-more"
        aria-label={`Actions for ${user.name || "unnamed user"}`}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(!open);
        }}
      >
        •••
      </button>
      {open && (
        <div className="users-menu">
          <Link to={`/users/${user.id}`}>View User Details</Link>
          {user.businesses ? (
            <Link to={`/users/${user.id}?tab=businesses`}>View Businesses</Link>
          ) : (
            <button disabled>View Businesses</button>
          )}
          <Link to={`/users/${user.id}?tab=activity`}>Activity History</Link>
          <button disabled>Block / Unblock User</button>
        </div>
      )}
    </div>
  );
}

export default function UsersTable({
  rows,
  loading,
  error,
  retry,
  total,
  page,
  limit,
  onPage,
  onSort,
  sortBy,
  sortDir,
}) {
  const sort = (key) =>
    onSort(key, sortBy === key && sortDir === "asc" ? "desc" : "asc");
  const sortable = (label, key) => (
    <button className="users-sort" onClick={() => sort(key)}>
      {label}
      {sortBy === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
    </button>
  );
  return (
    <Card className="users-table-card">
      <div className="users-table-heading">
        <div>
          <h3>All Users</h3>
        </div>
        <span className="mute">{n(total)} users</span>
      </div>
      {loading && !rows ? (
        <Loading />
      ) : error ? (
        <LoadError what="users" error={error} retry={retry} />
      ) : !rows?.length ? (
        <div className="users-state">
          <b>No users found</b>
          <span>Try clearing a filter or changing your search.</span>
        </div>
      ) : (
        <div className="users-table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{sortable("User Details", "name")}</th>
                <th>Mobile Number</th>
                <th>{sortable("Businesses", "businesses")}</th>
                <th>{sortable("Registered Date", "registeredAt")}</th>
                <th>{sortable("Account Status", "status")}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((user, index) => (
                <tr key={user.id}>
                  <td>#{(page - 1) * limit + index + 1}</td>
                  <td>
                    <Link className="users-person" to={`/users/${user.id}`}>
                      <span className="users-avatar">
                        {initials(user.name)}
                      </span>
                      <span>
                        <b>{user.name || "Unnamed user"}</b>
                        <small>{user.email || "No email"}</small>
                      </span>
                    </Link>
                  </td>
                  <td>{phoneText(user.phone)}</td>
                  <td>{n(user.businesses)}</td>
                  <td>{fmtDMY(user.registeredAt)}</td>
                  <td>
                    <Status s={user.status} />
                  </td>
                  <td>
                    <Actions user={user} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} limit={limit} total={total} onPage={onPage} />
    </Card>
  );
}
