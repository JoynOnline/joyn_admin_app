import { useState } from "react";
import { Link } from "react-router-dom";
import { Btn, Card, Chip, Loading, Status } from "../ui";
import { fmtDMY } from "../../lib";

const initials = (name) =>
  name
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
        aria-label={`Actions for ${user.name}`}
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
          <button disabled={!user.businesses}>View Businesses</button>
          <button>Activity History</button>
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
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(page * limit, total);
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
        <div className="users-state" role="alert">
          <b>Could not load users</b>
          <span>{error.message}</span>
          <Btn onClick={retry}>Try again</Btn>
        </div>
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
                        {user.avatar ? (
                          <img src={user.avatar} alt="" />
                        ) : (
                          initials(user.name)
                        )}
                      </span>
                      <span>
                        <b>{user.name}</b>
                        <small>{user.email}</small>
                      </span>
                    </Link>
                  </td>
                  <td>{user.phone || "-"}</td>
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
      {total > 0 && (
        <div className="users-pager">
          <span className="mute">
            {from}-{to} of {n(total)}
          </span>
          <div>
            <Btn disabled={page <= 1} onClick={() => onPage(page - 1)}>
              Previous
            </Btn>
            <Btn disabled={to >= total} onClick={() => onPage(page + 1)}>
              Next
            </Btn>
          </div>
        </div>
      )}
    </Card>
  );
}
