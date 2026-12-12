import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Apple, ChartNoAxesCombined, LayoutDashboard, LogOut, Salad, ShieldCheck, Utensils } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Salad size={22} /></span><span>nutrify<span className="brand-dot">.</span></span></div>
        <p className="side-label">WORKSPACE</p>
        <nav className="side-nav">
          <NavLink to="/" end><LayoutDashboard size={18} /> Overview</NavLink>
          <NavLink to="/foods"><Apple size={18} /> Explore foods</NavLink>
          <NavLink to="/track"><ChartNoAxesCombined size={18} /> My food track</NavLink>
          {user?.role === "admin" && <NavLink to="/admin"><ShieldCheck size={18} /> Admin studio</NavLink>}
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-tip"><span className="tip-icon"><Utensils size={17} /></span><b>Small choices,<br />big changes.</b><p>Build a healthier routine one meal at a time.</p></div>
          <button className="logout-button" onClick={handleLogout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div><span className="eyebrow">YOUR PERSONAL FOOD COMPANION</span><h2>Good food. Good mood.</h2></div>
          <div className="profile"><div className="avatar">{(user?.name || "N").charAt(0).toUpperCase()}</div><div><b>{user?.name || "Nutrify User"}</b><span>{user?.role || "member"}</span></div></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}