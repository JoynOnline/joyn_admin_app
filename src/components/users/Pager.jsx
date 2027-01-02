import { Btn } from "../ui";

export default function Pager({ page, limit, total, onPage }) {
  if (!total) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return (
    <div className="users-pager">
      <span className="mute">
        {from}-{to} of {Number(total).toLocaleString("en-IN")}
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
  );
}
