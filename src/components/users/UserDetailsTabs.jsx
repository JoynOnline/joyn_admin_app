import { useState } from "react";
import { Card } from "../ui";
import BusinessTable from "./UserDetailTabs/BusinessTable";
import ActivityHistory from "./UserDetailTabs/ActivityHistory";
import AuthenticationHistory from "./UserDetailTabs/AuthenticationHistory";
import UserOverview from "./UserDetailTabs/UserOverview";

const tabs = [
  "Overview",
  "Businesses",
  "Activity History",
  "Authentication History",
  // "Account History",
];

export default function UserDetailsTabs({ user, onViewBusiness }) {
  const [active, setActive] = useState(tabs[0]);

  return (
    <Card className="users-tabs-card">
      <div className="users-tabs" role="tablist" aria-label="User details">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            className={active === tab ? "active" : ""}
            onClick={() => setActive(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="users-tab-content">
        {active === "Overview" && <UserOverview user={user} />}
        {active === "Businesses" && (
          <BusinessTable onViewBusiness={onViewBusiness} />
        )}

        {active === "Activity History" && <ActivityHistory />}

        {active === "Authentication History" && <AuthenticationHistory />}

        {active === "Account History" && (
          <>
            <h3>Account History</h3>
            <p className="mute">
              Account-related records will be displayed here.
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
