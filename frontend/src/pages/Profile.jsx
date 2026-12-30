import { AtSign, BadgeCheck, CalendarDays, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  return <div className="workspace-page">
    <div className="workspace-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR DETAILS, AT A GLANCE</span><h1>Good to know <em>you.</em></h1><p>Your EasyGov account information.</p></div><span className="secure-note"><ShieldCheck size={17} /> Protected account</span></div>
    <section className="profile-card"><div className="profile-banner"><span className="profile-banner-mark">✳</span><div className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}</div></div><div className="profile-content"><div className="profile-heading"><div><h2>{user?.name}</h2><p>{user?.college || (user?.role === "admin" ? "EasyGov administrator" : "Citizen account")}</p></div><span className="verified-profile"><BadgeCheck size={15} /> Active account</span></div><div className="profile-details"><div><span><UserRound size={16} /></span><small>FULL NAME</small><strong>{user?.name}</strong></div><div><span><AtSign size={16} /></span><small>EMAIL ADDRESS</small><strong>{user?.email}</strong></div><div><span><Phone size={16} /></span><small>MOBILE NUMBER</small><strong>{user?.phone || "Not added yet"}</strong></div><div><span><CalendarDays size={16} /></span><small>COLLEGE / ORGANIZATION</small><strong>{user?.college || "Not added yet"}</strong></div></div><div className="profile-notice"><ShieldCheck size={17} /><div><strong>Your privacy matters.</strong><p>Your contact information is only used to support your EasyGov account and service requests.</p></div></div></div></section>
  </div>;
}
