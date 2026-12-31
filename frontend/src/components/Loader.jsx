export default function Loader({ label = "Loading your services…" }) {
  return <div className="loader-wrap" role="status"><span className="spinner" /><span>{label}</span></div>;
}
