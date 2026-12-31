import { ArrowDown, ArrowRight, BadgeCheck, Building2, FileCheck2, FileText, HeartHandshake, Landmark, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import { developerProfile } from "../data/profile";

const services = [
  { title: "Income certificate", description: "Proof of annual family income for benefits and applications.", icon: FileText, color: "lavender" },
  { title: "Community certificate", description: "Apply for a community certificate and follow its progress.", icon: Landmark, color: "mint" },
  { title: "Nativity certificate", description: "Request official confirmation of your place of origin.", icon: Building2, color: "peach" },
  { title: "Residence certificate", description: "Get proof of residence for services and education.", icon: FileCheck2, color: "sky" }
];

export default function Home() {
  const [reference, setReference] = useState("");
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [searching, setSearching] = useState(false);

  async function track(event) {
    event.preventDefault();
    if (!reference.trim()) return;
    setSearching(true); setError(""); setApplication(null);
    try {
      const { data } = await api.get(`/applications/track/${encodeURIComponent(reference.trim())}`);
      setApplication(data.application);
    } catch (requestError) { setError(requestError.message); }
    finally { setSearching(false); }
  }

  return <>
    <main>
      <section className="hero">
        <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow eyebrow-light"><span className="live-dot" /> YOUR PUBLIC SERVICES, REIMAGINED</div>
            <h1>Government services.<br /><em>Without the runaround.</em></h1>
            <p>Apply for essential services, send documents securely, and know exactly where things stand — all in one place.</p>
            <div className="hero-actions"><Link to="/services" className="button button-white">Explore services <ArrowRight size={17} /></Link><a className="hero-text-link" href="#how">See how it works <ArrowDown size={16} /></a></div>
            <div className="hero-trust"><div className="trust-avatars"><img src={developerProfile.photo} alt={developerProfile.name} /></div><div><strong>{developerProfile.name} · {developerProfile.branch}</strong><small>{developerProfile.projectTitle} project developer</small></div><span className="trust-separator" /><ShieldCheck size={18} /><span className="trust-secure">Secure public service portal</span></div>
            <Link className="hero-developer-card" to="/developer-profile">
              <img src={developerProfile.photo} alt={developerProfile.name} />
              <div><small>PROJECT DEVELOPER</small><strong>{developerProfile.name}</strong><span>{developerProfile.college}</span><span>{developerProfile.branch} · {developerProfile.collegeLocation}</span></div>
              <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-art" aria-label="EasyGov application overview illustration">
            <div className="art-glow" />
            <div className="art-window">
              <div className="art-window-head"><div className="art-dots"><i /><i /><i /></div><span>YOUR APPLICATIONS</span><span className="art-window-user">S</span></div>
              <div className="art-welcome"><div><small>{developerProfile.projectTitle} PROJECT</small><strong>Welcome, {developerProfile.name} <span>✦</span></strong><p>Here’s the latest on your requests.</p></div><span className="art-bell">♧</span></div>
              <div className="art-stat-row"><div><small>ACTIVE REQUESTS</small><strong>02</strong><span>Both moving along</span></div><div><small>COMPLETED</small><strong>04</strong><span>Certificates ready</span></div></div>
              <div className="art-request"><span className="art-file"><FileCheck2 size={17} /></span><div><strong>Income certificate</strong><small>EG-2025-8F2A91 · 3 days ago</small></div><span className="art-progress"><i /></span><b>In review</b></div>
              <div className="art-request"><span className="art-file peach"><Landmark size={17} /></span><div><strong>Community certificate</strong><small>EG-2025-2C08B4 · 1 week ago</small></div><span className="art-complete"><BadgeCheck size={16} /></span><b className="complete-copy">Verified</b></div>
              <div className="art-doc-note"><span><ShieldCheck size={15} /></span><p><strong>A quick update</strong><br />Your documents are safe and sound.</p><ArrowRight size={15} /></div>
            </div>
            <div className="float-note"><span className="float-check"><BadgeCheck size={18} /></span><span><strong>Application received</strong><small>We’ll keep you posted</small></span></div>
            <div className="float-seal"><ShieldCheck size={20} /><span>VERIFIED<br />& SECURE</span></div>
          </div>
        </div>
        <div className="hero-bottom-line"><div className="container"><span><ShieldCheck size={14} /> A trusted digital service</span><span>For citizens · By public service teams</span><a href="#services">Scroll to explore <ArrowDown size={13} /></a></div></div>
      </section>

      <section className="services-section section-pad" id="services">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> SERVICES THAT MATTER</div><h2>Everyday services,<br /><em>made easier.</em></h2></div><div className="section-heading-right"><p>Find the service you need. Apply when it suits you. Keep moving without another trip to an office.</p><Link to="/services" className="text-link">View all services <ArrowRight size={16} /></Link></div></div>
          <div className="service-grid">{services.map(({ title, description, icon: Icon, color }, index) => <Link className="service-card" to="/services" key={title}><div className={`service-icon ${color}`}><Icon size={21} /></div><span className="service-index">0{index + 1}</span><h3>{title}</h3><p>{description}</p><span className="service-card-link">Learn more <ArrowRight size={15} /></span></Link>)}</div>
          <Link className="all-services-strip" to="/services"><span className="all-services-icon"><Sparkles size={18} /></span><span><strong>Looking for something else?</strong><small>Browse our full list of available public services.</small></span><span className="all-services-cta">Explore all services <ArrowRight size={15} /></span></Link>
        </div>
      </section>

      <section className="how-section section-pad" id="how">
        <div className="container how-grid">
          <div className="how-intro"><div className="eyebrow"><span className="eyebrow-line" /> CLEAR AT EVERY STEP</div><h2>From application<br />to answer, <em>together.</em></h2><p>No confusing process. No wondering what happens next. We’ll guide you through each step and keep you informed along the way.</p><Link to="/apply" className="button button-primary">Start an application <ArrowRight size={16} /></Link><div className="how-note"><HeartHandshake size={18} /><span>Built around what citizens need.</span></div></div>
          <div className="steps">{[{ n: "01", title: "Choose your service", text: "Find the certificate or service you need and see what to prepare." }, { n: "02", title: "Apply in a few steps", text: "Share your details and add documents from the comfort of home." }, { n: "03", title: "Follow every update", text: "Check progress any time. We’ll let you know when something changes." }].map((step) => <div className="step" key={step.n}><span className="step-number">{step.n}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><span className="step-check"><BadgeCheck size={17} /></span></div>)}</div>
        </div>
      </section>

      <section className="track-section section-pad" id="track">
        <div className="container track-panel">
          <div className="track-content"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> A LITTLE LESS WONDERING</div><h2>Wondering where<br />things stand?</h2><p>Your reference number is all you need. Check the latest status in a moment.</p>
            <form className="track-form" onSubmit={track}><label htmlFor="track-ref">APPLICATION REFERENCE</label><div className="track-input-wrap"><Search size={18} /><input id="track-ref" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="e.g. EG-2025-8F2A91" required /><button className="button button-primary" type="submit" disabled={searching}>{searching ? "Checking…" : "Check status"} <ArrowRight size={15} /></button></div><small>Find this on your application confirmation.</small></form>
            {error && <div className="track-result-error" role="alert">{error}</div>}
            {application && <div className="track-result"><span><BadgeCheck size={17} /></span><div><strong>{application.service}</strong><small>{application.applicationId} · Updated {new Date(application.updatedAt).toLocaleDateString("en-IN")}</small></div><StatusBadge status={application.status} /></div>}
          </div>
          <div className="track-art"><div className="track-orbit orbit-a" /><div className="track-orbit orbit-b" /><div className="track-orbit orbit-c" /><div className="track-card-mini"><span className="mini-icon"><FileCheck2 size={19} /></span><span><small>APPLICATION STATUS</small><strong>Moving right along</strong></span><BadgeCheck size={18} /></div><div className="track-stamp"><ShieldCheck size={27} /><small>SAFE &<br />SECURE</small></div><span className="track-art-caption">Your journey, in view.</span></div>
        </div>
      </section>

      <section className="closing-section"><div className="container closing-inner"><div><span className="closing-spark">✳</span><div className="eyebrow"><span className="eyebrow-line" /> HERE WHEN YOU NEED US</div><h2>Good service should<br />feel <em>simple.</em></h2></div><div className="closing-right"><p>Let’s take the next step together. Start your public service application whenever you’re ready.</p><Link className="button button-primary" to="/apply">Start an application <ArrowRight size={16} /></Link></div></div></section>
    </main>
  </>;
}
