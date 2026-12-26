import { Chip, Row, Status } from "../ui";
import { fmtDMY } from "../../lib";

const initials = (name) =>
  (name || "?")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function UserDetailsHeader({ user }) {
  return (
    <section className="card users-detail-header">
      <div className="users-detail-identity">
        <span className="users-avatar users-avatar-lg">
          {user.avatar ? <img src={user.avatar} alt="" /> : initials(user.name)}
        </span>
        <div>
          <h2>{user.fullName || user.name}</h2>
          <p className="mute">{user.email}</p>
        </div>
        <Status s={user.status} />
      </div>
      <div className="users-detail-grid">
        <Row label="User ID">#{user.id}</Row>
        <Row label="Mobile Number">{user.phone || "-"}</Row>
        <Row label="Registration Date">{fmtDMY(user.registeredAt)}</Row>
        <Row label="Login Method">{user.loginMethod || "-"}</Row>
        <Row label="Email Verification">
          <Chip k={user.emailVerified ? "ok" : ""}>
            {user.emailVerified ? "Verified" : "Unverified"}
          </Chip>
        </Row>
        <Row label="Mobile Verification">
          <Chip k={user.phoneVerified ? "ok" : ""}>
            {user.phoneVerified ? "Verified" : "Unverified"}
          </Chip>
        </Row>
      </div>
    </section>
  );
}
