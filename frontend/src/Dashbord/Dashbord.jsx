
import { useState } from "react";
import Books from "../Books/Books.jsx";
import Members from "../Members/Members.jsx";
import Circulation from "../Circulation/Circulation.jsx";
import Settings from "../Settings/Settings.jsx";
import Reports from "../Reports/Reports.jsx";
import "./Dashbord.css";

function Dashboard({ user, stats, loading, message, onLogout }) {
  const [activeSection, setActiveSection] = useState("dashboard");

  const cards = stats
    ? [
        { title: "Total Books", value: stats.totalBooks, icon: "📚" },
        { title: "Total Members", value: stats.totalMembers, icon: "👥" },
        { title: "Issued Books", value: stats.issuedBooks, icon: "📖" },
        { title: "Returned Books", value: stats.returnedBooks, icon: "📦" },
        { title: "Available Copies", value: stats.availableCopies, icon: "✅" },
        { title: "Total Fine", value: `₹${stats.totalFine}`, icon: "💰" }
      ]
    : [];

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>📚 My Library</h2>

        <nav>
          {[
            ["dashboard", "Dashboard"],
            ["books", "Books"],
            ["members", "Members"],
            ["circulation", "Issue & Return"],
            ["reports", "Reports"],
            ...(user?.role === "admin" ? [["settings", "Settings"]] : [])
          ].map(([id, label]) => (
            <button key={id} className={activeSection === id ? "active" : ""} onClick={() => setActiveSection(id)}>{label}</button>
          ))}
        </nav>

        <p className="sidebar-footer">
          Library Management System
        </p>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <h1>Dashboard Overview</h1>
            <p>Welcome, {user?.name || "Admin"}!</p>
          </div>

          <div>
            <span className="admin-label">
              {user?.role || "Admin"}
            </span>

            <button onClick={onLogout}>
              Logout
            </button>
          </div>
        </header>

        {activeSection === "books" && <Books />}
        {activeSection === "members" && <Members />}
        {activeSection === "circulation" && <Circulation />}
        {activeSection === "reports" && <Reports />}
        {activeSection === "settings" && user?.role === "admin" && <Settings />}

        {activeSection === "dashboard" && (
        <>
        <section className="welcome-card">
          <div>
            <h2>Welcome Back! 👋</h2>
            <p>
              Manage your books, members and borrowing records.
            </p>
          </div>
          <span>📚</span>
        </section>

        {/* Statistics */}
        <section className="stats-grid">

          {loading ? (
            <p>Loading statistics...</p>
          ) : stats ? (
            cards.map((card) => (
              <div className="stat-card" key={card.title}>
                <div className="stat-icon">{card.icon}</div>

                <div>
                  <p>{card.title}</p>
                  <h2>{card.value}</h2>
                </div>
              </div>
            ))
          ) : (
            <div className="error-card">
              <h3>Dashboard unavailable</h3>
              <p>{message}</p>
              <p>Please login with your admin account.</p>
            </div>
          )}

        </section>

        {/* Library Summary */}
        <section className="content-card">
          <h2>Library Summary</h2>

          {stats ? (
            <>
              <div className="summary-row">
                <span>Total Book Copies</span>
                <strong>{stats.totalCopies}</strong>
              </div>

              <div className="summary-row">
                <span>Available Copies</span>
                <strong>{stats.availableCopies}</strong>
              </div>

              <div className="summary-row">
                <span>Currently Issued</span>
                <strong>{stats.issuedBooks}</strong>
              </div>

              <div className="summary-row">
                <span>Returned Records</span>
                <strong>{stats.returnedBooks || 0}</strong>
              </div>
            </>
          ) : (
            <p>Statistics will appear after successful login.</p>
          )}
        </section>
        </>
        )}
        <footer className="footer">
          © 2026 Library Management System | Built with MERN Stack
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
