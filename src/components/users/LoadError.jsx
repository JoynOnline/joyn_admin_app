import { Btn } from "../ui";

export default function LoadError({ what, error, retry }) {
  return (
    <div className="users-state" role="alert">
      <b>Could not load {what}</b>
      <span>{error.message}</span>
      <Btn onClick={retry}>Try again</Btn>
    </div>
  );
}
