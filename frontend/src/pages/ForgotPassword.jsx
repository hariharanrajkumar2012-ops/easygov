import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function ForgotPassword() {
  const { authenticate, offline } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [devOtp, setDevOtp] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendResetCode(event) {
    event.preventDefault();
    if (offline) {
      setError("Connect to the internet to reset your password.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.post("/auth/password-reset/send", { phone });
      setCodeSent(true);
      setDevOtp(data.devOtp || "");
      setNotice(data.message);
    } catch (requestError) {
      if (requestError.status === 503) setNotice(requestError.message);
      else setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitReset(event) {
    event.preventDefault();
    if (offline) {
      setError("Connect to the internet to reset your password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/password-reset/verify", { phone, otp, password });
      authenticate(data);
      navigate(data.user.role === "admin" ? "/admin" : "/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page">
    <div className="auth-side"><div className="auth-side-inner">
      <Link to="/" className="brand brand-light"><span className="brand-mark"><span /><span /><span /></span><span className="brand-copy"><strong>easygov</strong><small>PUBLIC SERVICES, MADE SIMPLE</small></span></Link>
      <div className="auth-side-copy"><span className="eyebrow eyebrow-light"><span className="live-dot" /> SECURE ACCOUNT RECOVERY</span><h1>A fresh start.<br /><em>One safe step.</em></h1><p>Verify the mobile number linked to your account, then choose a new password.</p><div className="auth-assurance"><ShieldCheck size={18} /><span>Your password is never sent by SMS.</span></div></div>
      <div className="auth-side-bottom">A more helpful way to access the services you count on.</div>
    </div></div>
    <div className="auth-form-area"><div className="auth-form-wrap">
      <Link to="/login" className="back-home"><ArrowLeft size={15} /> Back to sign in</Link>
      <span className="eyebrow"><span className="eyebrow-line" /> PASSWORD RECOVERY</span>
      <h2>Reset your password.</h2>
      <p className="auth-subtitle">We’ll text a one-time code to the mobile number on your account.</p>
      {error && <div className="form-alert" role="alert">{error}</div>}
      {notice && <div className="form-success" role="status">{notice}</div>}
      {!codeSent ? (
        <form className="form-stack" onSubmit={sendResetCode}>
          <label>Mobile number<input type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Sending reset code…" : "Send reset code"} {!busy && <ArrowRight size={16} />}</button>
        </form>
      ) : (
        <form className="form-stack" onSubmit={submitReset}>
          {devOtp && <div className="form-success" role="status">Development code: <strong>{devOtp}</strong></div>}
          <label>6-digit code<input className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} pattern="[0-9]{6}" required /></label>
          <label>New password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" maxLength="128" required /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength="8" maxLength="128" required /></label>
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Updating password…" : "Reset password & sign in"} {!busy && <ArrowRight size={16} />}</button>
          <button type="button" className="otp-change" onClick={() => { setCodeSent(false); setOtp(""); setDevOtp(""); setNotice(""); }}>Change mobile number</button>
        </form>
      )}
      <div className="auth-switch">Remembered your password? <Link to="/login">Sign in <ArrowRight size={14} /></Link></div>
      <div className="auth-privacy"><ShieldCheck size={16} /> Your sign-in is private and secure.</div>
    </div></div>
  </main>;
}
