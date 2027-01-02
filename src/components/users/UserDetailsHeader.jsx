import { Chip, Row, Status } from "../ui";
import { fmtDMY, phoneText } from "../../lib";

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
          {initials(user.name)}
        </span>
        <div>
          <h2>{user.name || "Unnamed user"}</h2>
          <p className="mute">{user.email || "No email"}</p>
        </div>
        <Status s={user.status} />
      </div>
      <div className="users-detail-grid">
        <Row label="User ID"><span title={user.id}>#{String(user.id).slice(0, 8)}</span></Row>
        <Row label="Mobile Number">{phoneText(user.phone)}</Row>
        <Row label="Registration Date">{fmtDMY(user.registeredAt)}</Row>
        <Row label="Last Active">
          {user.lastActive ? fmtDMY(user.lastActive) : "No activity yet"}
        </Row>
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
