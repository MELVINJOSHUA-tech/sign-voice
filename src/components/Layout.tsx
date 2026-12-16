import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, AudioLines, BookOpen, ChevronDown, CircleHelp, Database, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, UserRound, X, Bell } from "lucide-react";
import { useAuth } from "../lib/auth";

const links = [
  { to: "/app/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/app/translator", label: "Live translator", icon: AudioLines },
  { to: "/app/data-collector", label: "Dataset collector", icon: Database },
  { to: "/app/library", label: "Sign library", icon: BookOpen },
  { to: "/app/history", label: "Recognition history", icon: Activity },
  { to: "/app/analytics", label: "Analytics", icon: ShieldCheck },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function AppLayout() {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Friend";

  async function handleSignOut() {
    try { await signOut(); navigate("/"); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not sign out."); }
  }

  return <div className="app-shell">
    {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <NavLink to="/" className="brand sidebar-brand"><span className="brand-mark"><AudioLines size={19} /></span><span>SIGN<span className="brand-light">VOICE</span></span></NavLink>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === "Live translator" && <span className="live-dot" />}</NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <a className="side-link help-link" href="mailto:hello@signvoice.app"><CircleHelp size={18} strokeWidth={1.8} /><span>Help & support</span></a>
        <div className="side-profile">
          <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>
          <span className="profile-copy"><b>{name}</b><small>{user?.email}</small></span>
          <button className="icon-button signout-icon" onClick={handleSignOut} title="Sign out"><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
    <div className="app-main">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
        <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><b>{links.find(link => window.location.pathname.startsWith(link.to))?.label ?? "Welcome"}</b></div>
        <div className="top-actions">
          <button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false); }}><Bell size={18} /></button>
          <button className="top-profile" onClick={() => { setProfileOpen(!profileOpen); setNotificationsOpen(false); }}><span className="avatar avatar-small">{name.slice(0, 1).toUpperCase()}</span><ChevronDown size={15} /></button>
          {notificationsOpen && <div className="profile-popover notification-popover"><strong>You're all caught up</strong><span>When there's something new, you'll find it here.</span></div>}
          {profileOpen && <div className="profile-popover"><strong>{name}</strong><span>{user?.email}</span><button onClick={() => { navigate("/app/settings"); setProfileOpen(false); }}><UserRound size={15} /> Account settings</button><button onClick={handleSignOut}><LogOut size={15} /> Sign out</button></div>}
        </div>
      </header>
      {error && <div className="inline-alert" role="alert">{error}<button onClick={() => setError("")}><X size={15} /></button></div>}
      <main className="app-content"><Outlet /></main>
    </div>
  </div>;
}
