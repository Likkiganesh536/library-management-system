import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [message, setMessage] = useState("Checking backend...");
  const [status, setStatus] = useState(false);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/health`)
      .then((response) => {
        setMessage(response.data.message);
        setStatus(true);
      })
      .catch((error) => {
        console.error(error);
        setMessage("Backend connection failed!");
        setStatus(false);
      });
  }, []);

  return (
    <div className="app">
      <h1>Library Management System</h1>

      <p className="subtitle">
        Welcome to our online library
      </p>

      <div className="status-card">
        <h2>Project Status</h2>

        <p>{message}</p>

        <span className={status ? "success" : "error"}>
          {status ? "Backend Connected" : "Not Connected"}
        </span>
      </div>

      <p className="footer">
        Built using MERN Stack
      </p>
    </div>
  );
}

export default App;