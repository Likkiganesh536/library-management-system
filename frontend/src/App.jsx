
import { useEffect, useState } from "react";
import axios from "axios";

import Login from "./Login/Login.jsx";
import Dashboard from "./Dashbord/Dashbord.jsx";
import MemberDashboard from "./Member/MemberDashboard.jsx";

import "./App.css"


function App() {

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("Loading dashboard...");
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {

    if (!user || user.role === "member") {
      return;
    }

    const fetchDashboard = async () => {
      setLoading(true);

      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `${API_URL}/api/reports/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setStats(response.data.stats);
        setMessage("Dashboard loaded successfully");

      } catch (error) {
        console.error("Dashboard error:", error);

        setMessage(
          error.response?.data?.message ||
          "Unable to load dashboard."
        );

        setStats(null);

      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();

  }, [API_URL, user]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }
  if (user.role === "member") {
    return (
      <div>
        <button className="member-logout" onClick={handleLogout}>Logout</button>
        <MemberDashboard user={user} />
      </div>
    );
  }

  return (
    <Dashboard
      user={user}
      stats={stats}
      loading={loading}
      message={message}
      onLogout={handleLogout}
    />
  );
}

export default App;
