import { ArrowRight, BadgeCheck, CalendarDays, Clock3, FileCheck2, Search, ShieldCheck } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import Loader from "../components/Loader";

export default function TrackApplication() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [reference, setReference] = useState("");
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/applications/${id}`)
      .then(({ data }) => setApplication(data.application))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function search(event) {
    event.preventDefault(); setSearching(true); setError(""); setApplication(null);
    try {
      const { data } = await api.get(`/applications/track/${encodeURIComponent(reference.trim())}`);
      setApplication(data.application);
    } catch (requestError) { setError(requestError.message); }
    finally { setSearching(false); }
  }
  if (loading) return <Loader label="Finding your application…" />;

  return <div className="workspace-page tracking-page">
    <div className="workspace-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> A CLEARER VIEW OF WHAT’S NEXT</span><h1>Keep your request <em>in sight.</em></h1><p>Enter your reference number to check the latest progress.</p></div><span className="secure-note"><ShieldCheck size={17} /> Private & secure</span></div>
    {location.state?.notice && <div className="form-success"><BadgeCheck size={18} /> {location.state.notice}</div>}
    {!id && <form className="tracking-search-panel" onSubmit={search}><label htmlFor="application-ref">YOUR APPLICATION REFERENCE</label><div><Search size={18} /><input id="application-ref" placeholder="EG-2025-8F2A91" value={reference} onChange={(event) => setReference(event.target.value)} required /><button className="button button-primary" disabled={searching}>{searching ? "Checking…" : "Check status"} <ArrowRight size={15} /></button></div><small>Your reference was shared when you submitted your application.</small></form>}
    {error && <div className="form-alert" role="alert">{error}</div>}
    {application && <section className="tracking-result-panel"><div className="tracking-result-head"><div><span className="eyebrow">APPLICATION REFERENCE</span><h2>{application.applicationId}</h2><p>{application.service}</p></div><StatusBadge status={application.status} /></div><div className="tracking-facts"><div><span><CalendarDays size={16} /></span><small>SUBMITTED</small><strong>{new Date(application.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong></div><div><span><FileCheck2 size={16} /></span><small>DOCUMENTS</small><strong>{application.documentStatus || "Not submitted"}</strong></div><div><span><Clock3 size={16} /></span><small>LAST UPDATED</small><strong>{new Date(application.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong></div></div>
      <div className="timeline-section"><div className="panel-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2>Status updates</h2></div></div><div className="timeline">{[...(application.history || [])].reverse().map((event, index) => <div className={`timeline-item ${index === 0 ? "timeline-current" : ""}`} key={`${event.status}-${event.createdAt || index}`}><span className="timeline-marker">{index === 0 ? <BadgeCheck size={15} /> : <span />}</span><div><strong>{event.status}</strong><p>{event.note || `Your request is ${event.status.toLowerCase()}.`}</p><small>{new Date(event.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></div></div>)}</div></div>
      {user && String(application.applicant) === user.id && <Link className="panel-footer-link" to="/upload">Manage supporting documents <ArrowRight size={15} /></Link>}
    </section>}
    {!application && !error && !id && <div className="track-help-card"><span><ShieldCheck size={20} /></span><div><strong>Only your reference is needed.</strong><p>Status tracking doesn’t reveal personal details. Sign in to see your full application record and documents.</p></div><Link to="/login">Sign in <ArrowRight size={14} /></Link></div>}
  </div>;
}
