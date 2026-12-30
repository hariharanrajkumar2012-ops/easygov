import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, FileUp, Info, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const serviceOptions = [
  "Income Certificate", "Community Certificate", "Nativity Certificate", "First Graduate Certificate",
  "OBC Certificate", "Birth Certificate", "Residence Certificate", "Widow Certificate",
  "Unemployment Certificate", "Legal Heir Certificate", "Unmarried Certificate",
  "Small / Marginal Farmer Certificate", "Agricultural Income Certificate", "Solvency Certificate",
  "New Smart Ration Card", "Ration Card Address Change", "Ration Card Family Member Add",
  "Ration Card Family Member Remove", "Ration Card Mobile Number Update", "Smart Card Print",
  "Old Age Pension", "Widow Pension", "Disability Pension", "Girl Child Protection Scheme",
  "Marriage Assistance Scheme", "Destitute Widow Pension", "Unmarried Women Pension",
  "Patta Transfer", "Joint Patta Transfer", "Chitta Download", "Adangal Extract",
  "Patta Subdivision", "Learner Licence", "Driving Licence Appointment",
  "Learner Licence Reprint", "Vehicle Details Search", "Death Certificate",
  "Marriage Registration Appointment", "Marriage Document Registration", "Police Complaint",
  "FIR Status Check", "CSR Status Check", "Complaint Status", "Electricity Bill Payment",
  "Property Tax Payment", "Water Tax Payment", "Consumer Complaint",
  "Government Exam Application", "Scholarship Application", "Health Benefit Enquiry",
  "Student Scholarship Support", "Education Record Request", "Other Service"
];
export default function ApplyService() {
  const { user, demoMode } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const requestedService = params.get("service");
  const [form, setForm] = useState({ service: serviceOptions.includes(requestedService) ? requestedService : "Income Certificate", applicantName: user?.name || "", dateOfBirth: "", phone: user?.phone || "", address: "", details: "" });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    if (demoMode) {
      const reference = `EG-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      navigate("/track", { state: { notice: `Application submitted successfully. Your reference is ${reference}.` } });
      setBusy(false);
      return;
    }
    try {
      const { data } = await api.post("/applications", form);
      if (files.length) {
        const upload = new FormData();
        upload.append("applicationId", data.application.applicationId);
        Array.from(files).forEach((file) => upload.append("documents", file));
        try { await api.post("/documents/upload", upload); }
        catch (uploadError) {
          navigate(`/applications/${data.application._id}`, { state: { notice: `Application created, but documents could not be uploaded: ${uploadError.message}. You can add them from My documents.` } });
          return;
        }
      }
      navigate(`/applications/${data.application._id}`, { state: { notice: `Application submitted successfully. Your reference is ${data.application.applicationId}.` } });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  return <div className="workspace-page form-page">
    <Link to="/services" className="back-home"><ArrowLeft size={15} /> Browse services</Link>
    <div className="workspace-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> START A REQUEST</span><h1>Let’s get this <em>started.</em></h1><p>Share a few details so the right team can help you.</p></div><span className="secure-note"><ShieldCheck size={17} /> Your details are secure</span></div>
    <form className="apply-layout" onSubmit={submit}>
      <div className="apply-main form-panel"><div className="form-section-head"><span className="form-step">01</span><div><h2>Your application</h2><p>Tell us which service you need and who it’s for.</p></div></div>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <div className="field-grid"><label className="field-span">Service<select value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}>{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select></label><label>Applicant’s full name<input value={form.applicantName} onChange={(event) => setForm({ ...form, applicantName: event.target.value })} minLength="2" required /></label><label>Date of birth<input type="date" value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} max={new Date().toISOString().slice(0, 10)} required /></label><label>Mobile number<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 43210" required /></label><label className="field-span">Current residential address<textarea rows="3" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="House / street, locality, city, state and PIN code" minLength="8" required /></label><label className="field-span">Anything else we should know? <span className="optional-label">Optional</span><textarea rows="3" value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} placeholder="Add a note for the team handling your request" maxLength="2000" /></label></div>
        <div className="form-section-head docs-section-head"><span className="form-step">02</span><div><h2>Supporting documents</h2><p>Add clear scans or photos (PDF, JPG or PNG, up to 5 MB each).</p></div></div>
        <label className="file-drop"><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple required onChange={(event) => setFiles(event.target.files)} /><span className="file-drop-icon"><FileUp size={21} /></span><strong>{files.length ? `${files.length} document${files.length === 1 ? "" : "s"} selected` : "Choose documents to upload"}</strong><small>{files.length ? Array.from(files).map((file) => file.name).join(" · ") : "Browse files from your device · PDF, JPG or PNG"}</small></label>
        <div className="form-info"><Info size={16} /><span>You can also add documents later from <Link to="/upload">My documents</Link>. An application reference will be created after you submit.</span></div>
      </div>
      <aside className="apply-aside"><div className="application-summary"><span className="summary-icon"><CalendarDays size={19} /></span><span className="eyebrow">BEFORE YOU SEND</span><h3>A few things to know.</h3><ul><li><CheckCircle2 size={16} /> Check your details before submitting.</li><li><CheckCircle2 size={16} /> You’ll get a unique tracking reference.</li><li><CheckCircle2 size={16} /> We’ll send updates to your workspace.</li></ul><div className="summary-shield"><ShieldCheck size={16} /> Your information is kept private.</div></div><button className="button button-primary apply-submit" disabled={busy}>{busy ? "Sending your application…" : "Submit application"} {!busy && <ArrowRight size={16} />}</button><p className="submit-caption">By submitting, you confirm these details are correct.</p></aside>
    </form>
  </div>;
}
