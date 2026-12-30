import { ArrowRight, Bell, CheckCircle2, Clock3, FilePlus2, FileText, Plus, Search, Sparkles, WifiOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import ApplicationCard from "../components/ApplicationCard";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { demoMode, offline, retryConnection } = useAuth();
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  useEffect(() => {
    if (demoMode || offline) {
      setLoading(false);
      return;
    }
    Promise.all([api.get("/applications"), api.get("/notifications")])
      .then(([apps, notes]) => { setApplications(apps.data.applications); setNotifications(notes.data.notifications); })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [demoMode, offline]);
  if (loading) return <Loader />;
  if (offline && !demoMode) {
    async function retry() {
      setRetrying(true);
      await retryConnection();
      setRetrying(false);
    }
    return <div className="workspace-page">
      <div className="workspace-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR EASYGOV WORKSPACE</span><h1>Your services,<br className="desktop-break" /> <em>when you’re ready.</em></h1><p>Your saved sign-in is available on this device.</p></div></div>
      <div className="offline-dashboard-note" role="status"><WifiOff size={19} /><span>Offline right now. Your application records and online services will appear when the connection is back.</span></div>
      <button className="button button-primary" onClick={retry} disabled={retrying}>{retrying ? "Checking connection…" : "Try again"} <ArrowRight size={15} /></button>
    </div>;
  }
  const pending = applications.filter((app) => !["Approved", "Rejected"].includes(app.status)).length;
  const approved = applications.filter((app) => app.status === "Approved").length;
  return <div className="workspace-page">
    <div className="workspace-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR EASYGOV WORKSPACE</span><h1>Your requests,<br className="desktop-break" /> <em>all in one place.</em></h1><p>Here’s what’s happening with your applications.</p></div>{demoMode ? <Link to="/services" className="button button-primary"><Plus size={17} /> Explore services</Link> : <Link to="/apply" className="button button-primary"><Plus size={17} /> New application</Link>}</div>
    {error && <div className="form-alert">{error}</div>}
    <div className="stat-grid"><div className="stat-card stat-blue"><span className="stat-icon"><FileText size={18} /></span><small>TOTAL APPLICATIONS</small><strong>{applications.length.toString().padStart(2, "0")}</strong><span>Requests submitted</span></div><div className="stat-card"><span className="stat-icon stat-amber"><Clock3 size={18} /></span><small>IN PROGRESS</small><strong>{pending.toString().padStart(2, "0")}</strong><span>Being worked on</span></div><div className="stat-card"><span className="stat-icon stat-green"><CheckCircle2 size={18} /></span><small>COMPLETED</small><strong>{approved.toString().padStart(2, "0")}</strong><span>Approved requests</span></div><Link to="/notifications" className="stat-card stat-clickable"><span className="stat-icon stat-purple"><Bell size={18} /></span><small>UPDATES</small><strong>{notifications.filter((note) => !note.read).length.toString().padStart(2, "0")}</strong><span>Unread notifications <ArrowRight size={13} /></span></Link></div>
    <div className="workspace-columns"><section className="workspace-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR ACTIVITY</span><h2>Recent applications</h2></div><Link to="/track" className="subtle-link"><Search size={15} /> Track one</Link></div>
      {applications.length ? <div className="application-list">{applications.slice(0, 5).map((app) => <ApplicationCard application={app} key={app._id} />)}</div> : <div className="empty-state"><span><FilePlus2 size={22} /></span><h3>Your next step starts here.</h3><p>Apply for a public service and follow your request from this workspace.</p><Link className="button button-primary" to="/services">Explore services <ArrowRight size={15} /></Link></div>}
      {applications.length > 5 && <Link to="/track" className="panel-footer-link">View your full application history <ArrowRight size={15} /></Link>}
    </section>
    <aside className="workspace-panel update-panel"><div className="panel-heading"><div><span className="eyebrow">IN THE LOOP</span><h2>Recent updates</h2></div><span className="panel-heading-icon"><Sparkles size={17} /></span></div>
      {notifications.length ? <div className="notification-preview-list">{notifications.slice(0, 4).map((note) => <div className="notification-preview" key={note._id}><span className={`notification-dot ${note.read ? "dot-muted" : ""}`} /><div><strong>{note.title}</strong><p>{note.message}</p><small>{new Date(note.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></div></div>)}</div> : <div className="quiet-empty"><Bell size={20} /><p>Updates about your applications will show up here.</p></div>}
      <Link to="/notifications" className="panel-footer-link">View all updates <ArrowRight size={15} /></Link>
    </aside></div>
    {!demoMode && <div className="workspace-tip"><span><Sparkles size={18} /></span><div><strong>A small tip</strong><p>Keep a photo or PDF of your supporting documents ready to make your next application even quicker.</p></div><Link to="/upload" className="text-link">My documents <ArrowRight size={14} /></Link></div>}
  </div>;
}
