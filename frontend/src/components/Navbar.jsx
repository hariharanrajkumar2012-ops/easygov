import { ArrowRight, Bell, Menu, ShieldCheck, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, demoMode } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const exit = () => { logout(); setMenuOpen(false); navigate("/"); };
  return (
    <header className="site-header">
      <div className="topline"><span><ShieldCheck size={14} /> Official public service portal</span><span>Secure · Simple · For everyone</span></div>
      <nav className="navbar container">
        <Link to="/" className="brand" aria-label="EasyGov home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span>
        </Link>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <NavLink to="/services" onClick={() => setMenuOpen(false)}>Services</NavLink>
          <Link to="/#track" onClick={() => setMenuOpen(false)}>Track application</Link>
          {user ? (
            <>
              <NavLink to={user.role === "admin" ? "/admin" : "/dashboard"} onClick={() => setMenuOpen(false)}>My workspace</NavLink>
              {!demoMode && <NavLink to="/notifications" className="icon-link" aria-label="Notifications" onClick={() => setMenuOpen(false)}><Bell size={17} /></NavLink>}
              <button className="nav-signin" onClick={exit}>Sign out <ArrowRight size={15} /></button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setMenuOpen(false)}>Sign in</NavLink>
              <Link className="button button-primary nav-cta" to="/register" onClick={() => setMenuOpen(false)}>Create account <ArrowRight size={15} /></Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
