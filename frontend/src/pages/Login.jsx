import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await api.post("/auth/login", form);
      authenticate(data);
      navigate(location.state?.from?.pathname || (data.user.role === "admin" ? "/admin" : "/dashboard"), { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-side"><div className="auth-side-inner"><Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link><div className="auth-side-copy"><span className="eyebrow eyebrow-light"><span className="live-dot" /> A BETTER WAY TO GET THINGS DONE</span><h1>Your services.<br /><em>One simple place.</em></h1><p>Pick up right where you left off. Your applications and updates are always close by.</p><div className="auth-assurance"><ShieldCheck size={18} /><span>Your information is protected with secure sign-in.</span></div></div><div className="auth-side-bottom">Public services should be straightforward. We’re here to make them that way.</div></div></div>
    <div className="auth-form-area"><div className="auth-form-wrap"><Link to="/" className="back-home"><ArrowLeft size={15} /> Back to home</Link><span className="eyebrow"><span className="eyebrow-line" /> WELCOME BACK</span><h2>Good to see you.</h2><p className="auth-subtitle">Sign in to pick up where you left off.</p>
      {error && <div className="form-alert" role="alert">{error}</div>}
      <form className="form-stack" onSubmit={submit}><label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label>Password<div className="password-wrap"><input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? "Signing you in…" : "Sign in securely"} {!busy && <ArrowRight size={16} />}</button></form>
      <div className="auth-switch">New to EasyGov? <Link to="/register">Create an account <ArrowRight size={14} /></Link></div><div className="auth-privacy"><ShieldCheck size={16} /> Your sign-in is private and secure.</div></div></div></main>;
}
