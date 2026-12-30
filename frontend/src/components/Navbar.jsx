import { ArrowRight, Menu, ShieldCheck, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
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
          <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>My workspace</NavLink>
          <Link className="button button-primary nav-cta" to="/apply" onClick={() => setMenuOpen(false)}>Start application <ArrowRight size={15} /></Link>
        </div>
      </nav>
    </header>
  );
}
