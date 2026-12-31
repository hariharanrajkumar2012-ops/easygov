import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-about">
          <Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link>
          <p>One trusted place to apply for public services, share documents, and follow every update.</p>
        </div>
        <div><h4>Explore</h4><Link to="/services">All services</Link><Link to="/#track">Track an application</Link><Link to="/register">Create an account</Link></div>
        <div><h4>Get in touch</h4><a href="mailto:support@easygov.gov.in"><Mail size={15} /> support@easygov.gov.in</a><a href="tel:18001203456"><Phone size={15} /> 1800 120 3456</a><span><MapPin size={15} /> Citizen support, Monday–Friday</span></div>
      </div>
      <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} EasyGov Services. Built for citizens.</span><span>Privacy · Accessibility · Help <ArrowUpRight size={13} /></span></div></div>
    </footer>
  );
}
