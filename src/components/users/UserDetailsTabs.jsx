import { useSearchParams } from "react-router-dom";
import { Card, Loading, useApi } from "../ui";
import { getUserBusinesses } from "../../services/userService";
import LoadError from "./LoadError";
import BusinessTable from "./UserDetailTabs/BusinessTable";
import ActivityHistory from "./UserDetailTabs/ActivityHistory";
import AuthenticationHistory from "./UserDetailTabs/AuthenticationHistory";
import UserOverview from "./UserDetailTabs/UserOverview";

const tabs = [
  ["overview", "Overview"],
  ["businesses", "Businesses"],
  ["activity", "Activity History"],
  ["logins", "Authentication History"],
];

export default function UserDetailsTabs({ user }) {
  const [params, setParams] = useSearchParams();
  const wanted = params.get("tab");
  const active = tabs.some(([key]) => key === wanted) ? wanted : "overview";
  // Loaded once and shared by the Overview and Businesses tabs.
  const [businesses, reload, error] = useApi(
    () => getUserBusinesses(user.id),
    [user.id],
  );

  return (
    <Card className="users-tabs-card">
      <div className="users-tabs" role="tablist" aria-label="User details">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === key}
            className={active === key ? "active" : ""}
            onClick={() => setParams({ tab: key }, { replace: true })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="users-tab-content">
        {active === "overview" && (
          <UserOverview
            user={user}
            businesses={businesses}
            businessesError={error}
            retryBusinesses={reload}
          />
        )}
        {active === "businesses" &&
          (error ? (
            <LoadError what="businesses" error={error} retry={reload} />
          ) : !businesses ? (
            <Loading />
          ) : (
            <BusinessTable businesses={businesses} />
          ))}
        {active === "activity" && <ActivityHistory userId={user.id} />}
        {active === "logins" && <AuthenticationHistory userId={user.id} />}
      </div>
    </Card>
  );
}
