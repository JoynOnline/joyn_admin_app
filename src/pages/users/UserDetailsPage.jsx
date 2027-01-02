import { Link, useOutletContext, useParams } from "react-router-dom";
import { useEffect } from "react";
import { Card, Loading } from "../../components/ui";
import UserDetailsHeader from "../../components/users/UserDetailsHeader";
import UserDetailsTabs from "../../components/users/UserDetailsTabs";
import { useApi } from "../../components/ui";
import { getUser } from "../../services/userService";
import "../../users.css";

export default function UserDetailsPage() {
  const { userId } = useParams();
  const { setTitle } = useOutletContext();
  const [user, reload, error] = useApi(() => getUser(userId), [userId]);
  useEffect(() => {
    if (user) setTitle(user.name || "Unnamed user");
  }, [user, setTitle]);
  if (error)
    return (
      <Card>
        <div className="users-state" role="alert">
          <b>Could not load user</b>
          <span>{error.message}</span>
          <div>
            <Link className="btn" to="/users">
              Back to users
            </Link>
            <button className="btn" onClick={reload}>
              Try again
            </button>
          </div>
        </div>
      </Card>
    );
  if (!user) return <Loading />;
  return (
    <div className="users-page users-details-page">
      <div>
        <Link className="btn" to="/users">
          Back to users
        </Link>
      </div>
      <UserDetailsHeader user={user} />
      <UserDetailsTabs user={user} />
    </div>
  );
}
