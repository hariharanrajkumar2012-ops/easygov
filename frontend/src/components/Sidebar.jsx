import { Bell, ChevronRight, ClipboardList, FilePlus2, LayoutDashboard, Search, Settings, ShieldCheck } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const links = [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/apply", label: "New application", icon: FilePlus2 },
    { to: "/track", label: "Track application", icon: Search },
    { to: "/upload", label: "My documents", icon: ClipboardList }
  ];
  return <aside className="sidebar">
    <div className="side-label">WORKSPACE</div>
    {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => `side-link ${isActive ? "side-active" : ""}`}><Icon size={18} /><span>{label}</span><ChevronRight size={14} className="side-chevron" /></NavLink>)}
    <div className="side-label side-label-spaced">ACCOUNT</div>
    <NavLink to="/notifications" className="side-link"><Bell size={18} /><span>Notifications</span></NavLink>
    <NavLink to="/profile" className="side-link"><Settings size={18} /><span>My profile</span></NavLink>
    <div className="sidebar-bottom">
      <div className="help-card"><ShieldCheck size={19} /><strong>Need a hand?</strong><span>Our citizen support team is here to help.</span><a href="mailto:support@easygov.gov.in">Contact support <ChevronRight size={13} /></a></div>
      <div className="side-user"><span className="avatar">S</span><div><strong>SINDHU</strong><small>PGPCET</small></div></div>
    </div>
  </aside>;
}
