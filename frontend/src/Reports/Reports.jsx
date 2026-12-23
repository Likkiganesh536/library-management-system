import { useEffect, useState } from "react";
import axios from "axios";
import "./Reports.css";

function Reports() {
  const API_URL = import.meta.env.VITE_API_URL;
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const [type, setType] = useState("overdue");
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");

  const load = async (nextType = type) => {
    try {
      const response = await axios.get(`${API_URL}/api/reports/${nextType}`, { headers });
      setItems(response.data.items || []);
      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load report");
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(type); }, [type]);

  const exportCsv = () => {
    if (!items.length) return;
    const rows = items.map((item) => [
      item.member?.name || item.title || "",
      item.book?.title || item.author || "",
      item.dueDate ? new Date(item.dueDate).toLocaleDateString() : item.issueCount || ""
    ]);
    const csv = [["Name/Title", "Book/Author", "Due Date/Count"], ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${type}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="reports-header"><h1>Reports</h1><button onClick={exportCsv}>Export CSV</button></div>
      <div className="report-tabs">
        <button className={type === "overdue" ? "active" : ""} onClick={() => setType("overdue")}>Overdue</button>
        <button className={type === "popular-books" ? "active" : ""} onClick={() => setType("popular-books")}>Most Borrowed</button>
        <button className={type === "monthly" ? "active" : ""} onClick={() => setType("monthly")}>Monthly Issues</button>
      </div>
      {message && <p className="reports-message">{message}</p>}
      <div className="reports-table-card">
        {type === "overdue" ? (
          <table><thead><tr><th>Member</th><th>Book</th><th>Due Date</th></tr></thead><tbody>{items.map((item, index) => <tr key={item._id ?? index}><td>{item.member?.name}</td><td>{item.book?.title}</td><td>{new Date(item.dueDate).toLocaleDateString()}</td></tr>)}</tbody></table>
        ) : type === "popular-books" ? (
          <table><thead><tr><th>Book</th><th>Author</th><th>Issues</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.bookId ?? index}><td>{item.title}</td><td>{item.author}</td><td>{item.issueCount}</td></tr>)}</tbody></table>
        ) : (
          <table><thead><tr><th>Year</th><th>Month</th><th>Issues</th></tr></thead><tbody>{items.map((item, index) => {
            const year = item._id?.year;
            const month = item._id?.month;
            return <tr key={year != null && month != null ? `${year}-${month}` : index}><td>{year ?? ""}</td><td>{month ?? ""}</td><td>{item.count}</td></tr>;
          })}</tbody></table>
        )}
      </div>
    </div>
  );
}
export default Reports;
