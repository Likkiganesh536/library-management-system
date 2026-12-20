
import { useState } from "react";
import axios from "axios";
import "./Login.css";

function Login({ onLogin }) {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [memberId, setMemberId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login"
        ? { email, password }
        : { name, email, password, memberId, phone };
      const response = await axios.post(`${API_URL}${endpoint}`, payload);

      const { token, user } = response.data;
      if (!token || !user) {
        throw new Error("The server returned an invalid authentication response.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      const serverMessage = err.response?.data?.message;
      const connectionMessage = err.request
        ? `Cannot connect to the library server at ${API_URL}. Start the backend and try again.`
        : err.message;
      setError(serverMessage || connectionMessage || `${mode === "login" ? "Login" : "Registration"} failed. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleLogin}>
        <div className="login-icon">📚</div>
        <h1>{mode === "login" ? "Library Login" : "Create Member Account"}</h1>
        <p>{mode === "login" ? "Sign in to your library account" : "Register to search and reserve books"}</p>

        <div className="auth-tabs">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Login</button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Register</button>
        </div>

        {error && <div className="login-error">{error}</div>}

        {mode === "register" && (
          <>
            <label>Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
            <label>Member ID</label>
            <input value={memberId} onChange={(e) => setMemberId(e.target.value)} required />
            <label>Phone (optional)</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </>
        )}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>
    </div>
  );
}

export default Login;
