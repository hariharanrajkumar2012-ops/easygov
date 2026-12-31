import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck, Smartphone } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const { authenticate, authenticateDemo, offline } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(() => ({ email: location.state?.email || "", password: "" }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [method, setMethod] = useState("email");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [serverStatus, setServerStatus] = useState(import.meta.env.DEV ? "ready" : offline ? "unavailable" : "checking");
  const serverStatusRef = useRef(import.meta.env.DEV ? "ready" : offline ? "unavailable" : "checking");
  const warmupRef = useRef(null);

  const warmServer = useCallback(() => {
    if (import.meta.env.DEV || serverStatusRef.current === "ready") return Promise.resolve(true);
    if (offline) return Promise.resolve(false);
    if (warmupRef.current) return warmupRef.current;

    serverStatusRef.current = "checking";
    setServerStatus("checking");
    const request = api.get("/health")
      .then(() => {
        serverStatusRef.current = "ready";
        setServerStatus("ready");
        return true;
      })
      .catch(() => {
        serverStatusRef.current = "unavailable";
        setServerStatus("unavailable");
        return false;
      })
      .finally(() => { warmupRef.current = null; });
    warmupRef.current = request;
    return request;
  }, [offline]);

  useEffect(() => {
    if (!offline && !import.meta.env.DEV) warmServer();
  }, [offline, warmServer]);

  async function submit(event) {
    event.preventDefault();
    if (import.meta.env.DEV) {
      const user = { id: "local-demo-user", name: "SINDHU", email: "hariharanrajkumar2012@gmail.com", phone: "9384141613", role: "citizen", college: "PGPCET" };
      authenticateDemo(user);
      navigate("/dashboard", { replace: true });
      return;
    }
    if (offline) { setError("Connect to the internet and sign in on this device once. After that, you can continue offline."); return; }
    setBusy(true); setError("");
    try {
      if (!(await warmServer())) throw new Error("EasyGov is starting or unavailable. Please wait a moment and try again.");
      const { data } = await api.post("/auth/login", form);
      authenticate(data);
      navigate(location.state?.from?.pathname || (data.user.role === "admin" ? "/admin" : "/dashboard"), { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function sendOtp(event) {
    event.preventDefault();
    if (offline) { setError("Connect to the internet and sign in on this device once. After that, you can continue offline."); return; }
    setBusy(true); setError("");
    try {
      if (!(await warmServer())) throw new Error("EasyGov is starting or unavailable. Please wait a moment and try again.");
      const { data } = await api.post("/auth/otp/send", { phone });
      setOtpSent(true);
      setDevOtp(data.devOtp || "");
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function verifyOtp(event) {
    event.preventDefault();
    if (offline) { setError("Connect to the internet to verify your OTP."); return; }
    setBusy(true); setError("");
    try {
      if (!(await warmServer())) throw new Error("EasyGov is starting or unavailable. Please wait a moment and try again.");
      const { data } = await api.post("/auth/otp/verify", { phone, otp });
      authenticate(data);
      navigate(location.state?.from?.pathname || (data.user.role === "admin" ? "/admin" : "/dashboard"), { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  function changeMethod(nextMethod) {
    setMethod(nextMethod); setError(""); setOtp(""); setOtpSent(false); setDevOtp("");
  }
  return <main className="auth-page"><div className="auth-side"><div className="auth-side-inner"><Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link><div className="auth-side-copy"><span className="eyebrow eyebrow-light"><span className="live-dot" /> A BETTER WAY TO GET THINGS DONE</span><h1>Your services.<br /><em>One simple place.</em></h1><p>Pick up right where you left off. Your applications and updates are always close by.</p><div className="auth-assurance"><ShieldCheck size={18} /><span>Your information is protected with secure sign-in.</span></div></div><div className="auth-side-bottom">Public services should be straightforward. We’re here to make them that way.</div></div></div>
    <div className="auth-form-area"><div className="auth-form-wrap"><Link to="/" className="back-home"><ArrowLeft size={15} /> Back to home</Link><span className="eyebrow"><span className="eyebrow-line" /> WELCOME BACK</span><h2>Good to see you.</h2><p className="auth-subtitle">Sign in to pick up where you left off.</p>
      {error && <div className="form-alert" role="alert">{error}</div>}
      {method === "email" && location.state?.notice && <div className="form-success" role="status">{location.state.notice}</div>}
      {serverStatus === "checking" && <div className="auth-connection-note" role="status">Connecting to EasyGov securely… You can enter your details while the service starts.</div>}
      {serverStatus === "unavailable" && !offline && <button type="button" className="auth-connection-retry" onClick={() => warmServer()}>Retry secure connection</button>}
      {offline && <div className="auth-connection-note" role="status">You’re offline. Sign in online once to enable saved-session access on this device.</div>}
      <div className="auth-methods" role="tablist" aria-label="Sign-in method">
        <button type="button" className={method === "otp" ? "active" : ""} onClick={() => changeMethod("otp")}><Smartphone size={15} /> Mobile OTP</button>
        <button type="button" className={method === "email" ? "active" : ""} onClick={() => changeMethod("email")}><KeyRound size={15} /> Email & password</button>
      </div>
      {method === "email" ? (
        <form className="form-stack" onSubmit={submit}><label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label>Password<div className="password-wrap"><input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={import.meta.env.DEV ? 8 : undefined} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? serverStatus === "checking" ? "Connecting to EasyGov…" : "Signing you in…" : import.meta.env.DEV ? "Open demo workspace" : "Sign in securely"} {!busy && <ArrowRight size={16} />}</button>{import.meta.env.DEV && <p className="demo-login-note">Local preview only: any valid email and an 8+ character password opens a demo workspace. No account data is saved.</p>}</form>
      ) : !otpSent ? (
        <form className="form-stack" onSubmit={sendOtp}><label>Mobile number<input type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? serverStatus === "checking" ? "Connecting to EasyGov…" : "Sending OTP…" : "Send 6-digit OTP"} {!busy && <ArrowRight size={16} />}</button></form>
      ) : (
        <form className="form-stack" onSubmit={verifyOtp}>
          {devOtp && <div className="form-success" role="status">Development OTP: <strong>{devOtp}</strong></div>}
          <label>Enter OTP<input className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} pattern="[0-9]{6}" required /></label>
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? serverStatus === "checking" ? "Connecting to EasyGov…" : "Verifying…" : "Verify & sign in"} {!busy && <ArrowRight size={16} />}</button>
          <button type="button" className="otp-change" onClick={() => { setOtpSent(false); setOtp(""); setDevOtp(""); }}>Change mobile number</button>
        </form>
      )}
      {method === "email" && <Link className="auth-forgot-link" to="/forgot-password">Forgot password?</Link>}
      <div className="auth-switch">New to EasyGov? <Link to="/register">Create an account <ArrowRight size={14} /></Link></div><div className="auth-privacy"><ShieldCheck size={16} /> Your sign-in is private and secure.</div></div></div></main>;
}
