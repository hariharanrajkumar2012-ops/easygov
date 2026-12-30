import { Bell, ChevronRight, ClipboardList, FilePlus2, LayoutDashboard, LogOut, Search, Settings, ShieldCheck } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout, demoMode } = useAuth();
  const navigate = useNavigate();
  const links = demoMode
    ? [{ to: "/dashboard", label: "Overview", icon: LayoutDashboard }]
    : user?.role === "admin"
    ? [{ to: "/admin", label: "Overview", icon: LayoutDashboard }, { to: "/admin#applications", label: "Applications", icon: ClipboardList }]
    : [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/apply", label: "New application", icon: FilePlus2 },
    { to: "/track", label: "Track application", icon: Search },
    { to: "/upload", label: "My documents", icon: ClipboardList }
  ];
  return <aside className="sidebar">
    <div className="side-label">WORKSPACE</div>
    {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end className={({ isActive }) => `side-link ${isActive ? "side-active" : ""}`}><Icon size={18} /><span>{label}</span><ChevronRight size={14} className="side-chevron" /></NavLink>)}
    {!demoMode && <>
      <div className="side-label side-label-spaced">ACCOUNT</div>
      <NavLink to="/notifications" className="side-link"><Bell size={18} /><span>Notifications</span></NavLink>
      <NavLink to="/profile" className="side-link"><Settings size={18} /><span>My profile</span></NavLink>
    </>}
    <div className="sidebar-bottom">
      <div className="help-card"><ShieldCheck size={19} /><strong>Need a hand?</strong><span>Our citizen support team is here to help.</span><a href="mailto:support@easygov.gov.in">Contact support <ChevronRight size={13} /></a></div>
      <div className="side-user"><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><div><strong>{user?.name}</strong><small>{user?.college || (user?.role === "admin" ? "Administrator" : "Citizen account")}</small></div><button title="Sign out" onClick={() => { logout(); navigate("/"); }}><LogOut size={17} /></button></div>
    </div>
  </aside>;
}
