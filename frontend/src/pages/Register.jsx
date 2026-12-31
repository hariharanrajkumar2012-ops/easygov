import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Register() {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      authenticate(data); navigate("/dashboard", { replace: true });
    } catch (requestError) {
      if ([401, 409].includes(requestError.status)) {
        navigate("/login", {
          replace: true,
          state: {
            email: form.email,
            notice: "Please sign in with your existing account."
          }
        });
        return;
      }
      setError(requestError.message);
    }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-side"><div className="auth-side-inner"><Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link><div className="auth-side-copy"><span className="eyebrow eyebrow-light"><span className="live-dot" /> YOUR PUBLIC SERVICES, REIMAGINED</span><h1>One account.<br /><em>A lot less running around.</em></h1><p>Apply from home, keep your documents in one place, and stay in the loop from day one.</p><div className="auth-assurance"><ShieldCheck size={18} /><span>Free to join. Your details stay yours.</span></div></div><div className="auth-side-bottom">A more helpful way to access the services you count on.</div></div></div>
    <div className="auth-form-area"><div className="auth-form-wrap"><Link to="/" className="back-home"><ArrowLeft size={15} /> Back to home</Link><span className="eyebrow"><span className="eyebrow-line" /> GET STARTED</span><h2>Let’s make it simpler.</h2><p className="auth-subtitle">Create your citizen account — it only takes a minute.</p>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <form className="form-stack" onSubmit={submit}><label>Full name<input autoComplete="name" placeholder="As it appears on your ID" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength="2" required /></label><label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label>Mobile number <span className="optional-label">Optional</span><input type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label><label>Create password<input type="password" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength="8" required /></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? "Creating your account…" : "Create account"} {!busy && <ArrowRight size={16} />}</button></form>
      <div className="auth-switch">Already have an account? <Link to="/login">Sign in <ArrowRight size={14} /></Link></div><div className="auth-privacy"><ShieldCheck size={16} /> By continuing, you agree to our terms and privacy notice.</div></div></div></main>;
}
