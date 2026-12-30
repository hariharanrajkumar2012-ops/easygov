import { ArrowDownToLine, ArrowRight, FileCheck2, FileUp, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";
import Loader from "../components/Loader";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

export default function UploadDocuments() {
  const { demoMode } = useAuth();
  const [applications, setApplications] = useState([]);
  const [applicationId, setApplicationId] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (demoMode) {
      setLoading(false);
      return;
    }
    api.get("/applications").then(({ data }) => { setApplications(data.applications); if (!applicationId && data.applications[0]) setApplicationId(data.applications[0].applicationId); })
      .catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [refresh, demoMode]);
  const selected = applications.find((app) => app.applicationId === applicationId);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const formData = new FormData();
      formData.append("applicationId", applicationId);
      Array.from(files).forEach((file) => formData.append("documents", file));
      const { data } = await api.post("/documents/upload", formData);
      setSuccess(`${data.documents.length} document${data.documents.length === 1 ? "" : "s"} added successfully.`);
      setFiles([]); event.target.reset(); setRefresh((value) => value + 1);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }
  async function openDocument(documentId) {
    try {
      const response = await api.get(`/documents/${documentId}`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (requestError) { setError(requestError.message); }
  }
  if (loading) return <Loader />;
  return <div className="workspace-page">
    <div className="workspace-heading compact-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> YOUR DOCUMENTS, IN ONE PLACE</span><h1>A little less <em>paperwork.</em></h1><p>Securely add supporting documents to an application.</p></div><span className="secure-note"><ShieldCheck size={17} /> Secure uploads</span></div>
    {error && <div className="form-alert" role="alert">{error}</div>}{success && <div className="form-success">{success}</div>}
    <div className="documents-layout"><section className="form-panel"><div className="form-section-head"><span className="form-step"><FileUp size={17} /></span><div><h2>Add documents</h2><p>Choose an application and the files you want to share.</p></div></div>
      {!applications.length ? <div className="empty-state"><span><FileCheck2 size={22} /></span><h3>No applications yet</h3><p>Submit an application before adding its supporting documents.</p></div> : <form className="form-stack" onSubmit={submit}><label>Application<select value={applicationId} onChange={(event) => setApplicationId(event.target.value)}>{applications.map((app) => <option value={app.applicationId} key={app._id}>{app.applicationId} — {app.service}</option>)}</select></label><label className="file-drop"><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple required onChange={(event) => setFiles(event.target.files)} /><span className="file-drop-icon"><FileUp size={21} /></span><strong>{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} ready to upload` : "Choose files from your device"}</strong><small>{files.length ? Array.from(files).map((file) => file.name).join(" · ") : "PDF, JPG or PNG · Up to 5 MB per file · Maximum 5 files"}</small></label><button className="button button-primary form-submit" disabled={busy}>{busy ? "Uploading securely…" : "Upload documents"} <ArrowRight size={15} /></button></form>}
      <div className="form-info"><ShieldCheck size={16} /><span>Files are stored privately and can only be viewed by you and the reviewing team.</span></div>
    </section><aside className="form-panel document-list-panel"><div className="panel-heading"><div><span className="eyebrow">APPLICATION FILES</span><h2>Submitted documents</h2></div></div>{selected?.documents?.length ? <div className="document-list">{selected.documents.map((doc) => <div className="document-row" key={doc._id}><span className="doc-file-icon"><FileCheck2 size={18} /></span><span className="document-row-copy"><strong>{doc.originalName}</strong><small>{(doc.size / 1024).toFixed(0)} KB · {new Date(doc.createdAt).toLocaleDateString("en-IN")}</small></span><StatusBadge status={doc.verificationStatus} /><button title="Open document" onClick={() => openDocument(doc._id)}><ArrowDownToLine size={17} /></button></div>)}</div> : <div className="quiet-empty"><FileCheck2 size={20} /><p>{selected ? "No documents have been added to this application." : "Choose an application to view its files."}</p></div>}
      {selected && <div className="selected-application-note"><span className="eyebrow">SELECTED APPLICATION</span><strong>{selected.service}</strong><small>{selected.applicationId}</small></div>}
    </aside></div>
  </div>;
}
