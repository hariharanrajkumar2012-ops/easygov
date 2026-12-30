import { ArrowRight, Bell, CheckCheck, FileCheck2, Info, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

function iconFor(title) {
  if (/document/i.test(title)) return FileCheck2;
  if (/application/i.test(title)) return Sparkles;
  return Info;
}

export default function Notifications() {
  const { demoMode } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (demoMode) {
      setLoading(false);
      return;
    }
    api.get("/notifications").then(({ data }) => setNotifications(data.notifications))
      .catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [demoMode]);
  async function markRead(id) {
    try {
      const { data } = await api.patch(`/notifications/${id}/read`);
      setNotifications((items) => items.map((item) => item._id === id ? data.notification : item));
    } catch (requestError) { setError(requestError.message); }
  }
  if (loading) return <Loader />;
  return <div className="workspace-page">
    <div className="workspace-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> A LITTLE MORE IN THE LOOP</span><h1>Your updates, <em>all here.</em></h1><p>Important notes about your applications and documents.</p></div><span className="notifications-count"><Bell size={16} /> {notifications.filter((note) => !note.read).length} unread</span></div>
    {error && <div className="form-alert">{error}</div>}
    <section className="notification-page-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR NOTIFICATIONS</span><h2>Recent updates</h2></div><span className="notification-total">{notifications.length} total</span></div>
      {notifications.length ? <div className="notification-page-list">{notifications.map((note) => { const Icon = iconFor(note.title); return <article className={`notification-item ${note.read ? "notification-read" : ""}`} key={note._id}><span className="notification-icon"><Icon size={18} /></span><div className="notification-item-content"><div className="notification-title"><strong>{note.title}</strong>{!note.read && <span className="unread-label">NEW</span>}</div><p>{note.message}</p><small>{new Date(note.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></div><div className="notification-item-actions">{note.application && <Link to={`/applications/${note.application}`} aria-label="View application"><ArrowRight size={17} /></Link>}{!note.read && <button title="Mark as read" onClick={() => markRead(note._id)}><CheckCheck size={17} /></button>}</div></article>; })}</div> : <div className="empty-state"><span><Bell size={22} /></span><h3>It’s quiet for now.</h3><p>We’ll let you know when there’s news about your requests.</p></div>}
    </section>
  </div>;
}
