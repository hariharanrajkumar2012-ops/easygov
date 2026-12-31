export default function StatusBadge({ status }) {
  const key = (status || "Submitted").toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge status-${key}`}>{status || "Submitted"}</span>;
}
