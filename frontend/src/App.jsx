import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import ApplyService from "./pages/ApplyService";
import TrackApplication from "./pages/TrackApplication";
import UploadDocuments from "./pages/UploadDocuments";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";

function WorkspaceLayout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return <div className="workspace-shell"><Sidebar /><div className="workspace-content"><Routes><Route path="dashboard" element={<Dashboard />} /><Route path="apply" element={<ApplyService />} /><Route path="track" element={<TrackApplication />} /><Route path="upload" element={<UploadDocuments />} /><Route path="notifications" element={<Notifications />} /><Route path="profile" element={<Profile />} /><Route path="applications/:id" element={<TrackApplication />} /></Routes></div></div>;
}

export default function App() {
  return <><Navbar /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/services" element={<Services />} />
    <Route path="/login" element={<Navigate to="/dashboard" replace />} />
    <Route path="/register" element={<Navigate to="/dashboard" replace />} />
    <Route path="/admin" element={<div className="workspace-shell"><Sidebar /><div className="workspace-content"><AdminDashboard /></div></div>} />
    <Route path="/*" element={<WorkspaceLayout />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><Footer /></>;
}
