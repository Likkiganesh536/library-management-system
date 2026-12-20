import { useEffect, useState } from "react";
import axios from "axios";
import "./Settings.css";

function Settings() {
  const API_URL = import.meta.env.VITE_API_URL;
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const [settings, setSettings] = useState({ loanPeriodDays: 14, finePerDay: 5, maxBooksPerMember: 3, maxUnpaidFine: 100 });
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/api/settings`, { headers }).then((response) => setSettings(response.data.settings)).catch((error) => setMessage(error.response?.data?.message || "Unable to load settings"));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    try {
      await axios.put(`${API_URL}/api/settings`, settings, { headers });
      setMessage("Library settings updated");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update settings");
    }
  };

  const change = (event) => setSettings({ ...settings, [event.target.name]: Number(event.target.value) });

  return (
    <form className="settings-page" onSubmit={save}>
      <h1>Library Settings</h1>
      {message && <div className="settings-message">{message}</div>}
      <div className="settings-grid">
        <label>Loan period (days)<input name="loanPeriodDays" type="number" min="1" value={settings.loanPeriodDays} onChange={change} /></label>
        <label>Fine per overdue day (₹)<input name="finePerDay" type="number" min="0" value={settings.finePerDay} onChange={change} /></label>
        <label>Maximum books per member<input name="maxBooksPerMember" type="number" min="1" value={settings.maxBooksPerMember} onChange={change} /></label>
        <label>Maximum unpaid fine (₹)<input name="maxUnpaidFine" type="number" min="0" value={settings.maxUnpaidFine} onChange={change} /></label>
      </div>
      <button type="submit">Save Settings</button>
    </form>
  );
}
export default Settings;
