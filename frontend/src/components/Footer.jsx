import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { developerProfile } from "../data/profile";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-about">
          <Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link>
          <p>One trusted place to apply for public services, share documents, and follow every update.</p>
        </div>
        <div><h4>Explore</h4><Link to="/services">All services</Link><Link to="/#track">Track an application</Link><Link to="/apply">Start an application</Link></div>
        <div className="footer-contact"><h4>Project & contact</h4><span className="footer-developer"><img src={developerProfile.photo} alt={developerProfile.name} /><strong>{developerProfile.name}</strong></span><a href={`mailto:${developerProfile.gmail}`}><Mail size={15} /> {developerProfile.gmail}</a><a href={`tel:+91${developerProfile.mobile}`}><Phone size={15} /> +91 {developerProfile.mobile}</a><span><MapPin size={15} /> {developerProfile.collegeLocation}</span><a href={developerProfile.github} target="_blank" rel="noreferrer">GitHub</a><a href={developerProfile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div>
      </div>
      <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} EasyGov Services. Built for citizens.</span><span>Privacy · Accessibility · Help <ArrowUpRight size={13} /></span></div></div>
    </footer>
  );
}
