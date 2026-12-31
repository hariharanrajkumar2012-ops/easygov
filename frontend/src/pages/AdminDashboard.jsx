import { ArrowRight, BadgeCheck, ClipboardCheck, Clock3, FileText, Search, ShieldCheck, Users, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";

const nextStatuses = ["Under Review", "Documents Required", "Approved", "Rejected"];
export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [applications, setApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);
  async function load() {
    try {
      const [dash, apps, docs] = await Promise.all([api.get("/admin/dashboard"), api.get("/admin/applications"), api.get("/admin/documents")]);
      setDashboard(dash.data); setApplications(apps.data.applications); setDocuments(docs.data.documents);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function changeStatus(applicationId, status) {
    setBusy(applicationId); setError("");
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      await load();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(""); }
  }
  async function verify(documentId, status) {
    setBusy(documentId); setError("");
    try {
      await api.patch(`/documents/${documentId}/verify`, { status });
      await load();
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(""); }
  }
  async function openDocument(documentId) {
    try {
      const response = await api.get(`/documents/${documentId}`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data); window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (requestError) { setError(requestError.message); }
  }
  if (loading) return <Loader label="Loading the service overview…" />;
  const filtered = applications.filter((app) => `${app.applicationId} ${app.service} ${app.applicant?.name} ${app.status}`.toLowerCase().includes(filter.toLowerCase()));
  return <div className="workspace-page admin-page">
    <div className="workspace-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> SERVICE TEAM WORKSPACE</span><h1>Good work starts<br className="desktop-break" /> with <em>a clear view.</em></h1><p>Here’s how citizen applications are moving through the process.</p></div><span className="admin-pill"><ShieldCheck size={15} /> Admin workspace</span></div>
    {error && <div className="form-alert" role="alert">{error}</div>}
    <div className="stat-grid admin-stat-grid"><div className="stat-card stat-blue"><span className="stat-icon"><Users size={18} /></span><small>CITIZENS</small><strong>{dashboard.stats.citizens}</strong><span>Registered accounts</span></div><div className="stat-card"><span className="stat-icon stat-purple"><FileText size={18} /></span><small>ALL APPLICATIONS</small><strong>{dashboard.stats.total}</strong><span>Across all services</span></div><div className="stat-card"><span className="stat-icon stat-amber"><Clock3 size={18} /></span><small>NEEDS ATTENTION</small><strong>{dashboard.stats.pending}</strong><span>Open applications</span></div><div className="stat-card"><span className="stat-icon stat-green"><BadgeCheck size={18} /></span><small>APPROVED</small><strong>{dashboard.stats.approved}</strong><span>Completed requests</span></div><div className="stat-card"><span className="stat-icon stat-red"><XCircle size={18} /></span><small>REJECTED</small><strong>{dashboard.stats.rejected}</strong><span>Closed requests</span></div></div>
    <section className="admin-panel" id="applications"><div className="panel-heading admin-table-heading"><div><span className="eyebrow">APPLICATION MANAGEMENT</span><h2>Citizen applications</h2></div><label className="table-search"><Search size={16} /><input placeholder="Search reference, service, citizen…" value={filter} onChange={(event) => setFilter(event.target.value)} /></label></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>REFERENCE / SERVICE</th><th>CITIZEN</th><th>SUBMITTED</th><th>DOCUMENTS</th><th>STATUS</th><th>UPDATE STATUS</th></tr></thead><tbody>{filtered.map((app) => <tr key={app._id}><td><strong className="table-ref">{app.applicationId}</strong><span>{app.service}</span></td><td><strong>{app.applicant?.name}</strong><span>{app.applicant?.email}</span></td><td>{new Date(app.createdAt).toLocaleDateString("en-IN")}</td><td>{app.documents?.length || 0} files</td><td><StatusBadge status={app.status} /></td><td><select aria-label={`Set status for ${app.applicationId}`} disabled={busy === app._id} value="" onChange={(event) => event.target.value && changeStatus(app._id, event.target.value)}><option value="">Choose…</option>{nextStatuses.filter((status) => status !== app.status).map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>
      {!filtered.length && <div className="quiet-empty"><Search size={20} /><p>No applications match this search.</p></div>}
    </section>
    <section className="admin-panel review-panel"><div className="panel-heading"><div><span className="eyebrow">DOCUMENT REVIEW</span><h2>Documents awaiting review</h2></div><span className="review-count"><ClipboardCheck size={15} /> {documents.length} pending</span></div>
      {documents.length ? <div className="review-list">{documents.map((doc) => <article className="review-row" key={doc._id}><span className="doc-file-icon"><FileText size={18} /></span><div className="review-doc-main"><strong>{doc.originalName}</strong><small>{doc.application?.applicationId} · {doc.application?.service}</small></div><div className="review-citizen"><strong>{doc.owner?.name}</strong><small>{new Date(doc.createdAt).toLocaleDateString("en-IN")}</small></div><button className="review-open" onClick={() => openDocument(doc._id)}>View file <ArrowRight size={14} /></button><button className="verify-button" disabled={busy === doc._id} onClick={() => verify(doc._id, "Verified")} title="Mark as verified"><BadgeCheck size={17} /></button><button className="reject-button" disabled={busy === doc._id} onClick={() => verify(doc._id, "Needs changes")} title="Request document changes"><XCircle size={17} /></button></article>)}</div> : <div className="quiet-empty"><ClipboardCheck size={20} /><p>All caught up — no documents are waiting for review.</p></div>}
    </section>
  </div>;
}
