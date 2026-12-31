import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import ForgotPassword from "./pages/ForgotPassword";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import ApplyService from "./pages/ApplyService";
import TrackApplication from "./pages/TrackApplication";
import UploadDocuments from "./pages/UploadDocuments";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import DeveloperProfile from "./pages/DeveloperProfile";
import AdminDashboard from "./pages/AdminDashboard";

function WorkspaceLayout() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return <div className="workspace-shell"><Sidebar /><div className="workspace-content"><Routes><Route path="dashboard" element={<Dashboard />} /><Route path="apply" element={<ApplyService />} /><Route path="track" element={<TrackApplication />} /><Route path="upload" element={<UploadDocuments />} /><Route path="notifications" element={<Notifications />} /><Route path="profile" element={<Profile />} /><Route path="applications/:id" element={<TrackApplication />} /></Routes></div></div>;
}

export default function App() {
  const { user, offline, demoMode } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    const path = new URLSearchParams(window.location.search).get("_easygov_path");
    if (path) {
      window.history.replaceState(null, "", import.meta.env.BASE_URL + path.replace(/^\//, ""));
      navigate(path, { replace: true });
    }
  }, [navigate]);
  return <><Navbar />{demoMode && <div className="offline-notice" role="status">Local demo mode: this is not a real account. Changes are not saved.</div>}{offline && user && <div className="offline-notice" role="status">You’re offline. Showing your saved sign-in; online-only features may be unavailable.</div>}<Routes>
    <Route path="/" element={<Home />} />
    <Route path="/developer-profile" element={<DeveloperProfile />} />
    <Route path="/services" element={<Services />} />
    <Route path="/login" element={user ? <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace /> : <Login />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
    <Route path="/forgot-password" element={user ? <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace /> : <ForgotPassword />} />
    <Route element={<ProtectedRoute admin />}><Route path="/admin" element={<div className="workspace-shell"><Sidebar /><div className="workspace-content"><AdminDashboard /></div></div>} /></Route>
    <Route element={<ProtectedRoute />}><Route path="/*" element={<WorkspaceLayout />} /></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><Footer /></>;
}
