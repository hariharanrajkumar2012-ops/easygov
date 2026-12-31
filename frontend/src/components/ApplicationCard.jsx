import { ArrowUpRight, CalendarDays, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function ApplicationCard({ application }) {
  return <article className="application-card">
    <div className="application-card-icon"><FileText size={20} /></div>
    <div className="application-card-main">
      <div className="application-card-top"><div><span className="application-ref">{application.applicationId}</span><h3>{application.service}</h3></div><StatusBadge status={application.status} /></div>
      <div className="application-card-bottom"><span><CalendarDays size={14} /> Submitted {new Date(application.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span><span>{application.documents?.length || 0} documents</span><Link to={`/applications/${application._id}`} aria-label={`View ${application.applicationId}`}><ArrowUpRight size={17} /></Link></div>
    </div>
  </article>;
}
