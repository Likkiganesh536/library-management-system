import { useEffect, useState } from "react";
import axios from "axios";
import "./Circulation.css";

const getDateInputValue = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function Circulation() {
  const API_URL = import.meta.env.VITE_API_URL;
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const [issues, setIssues] = useState([]);
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ memberId: "", bookId: "", dueDate: getDateInputValue(14) });
  const [message, setMessage] = useState("");

  const load = async () => {
    const [issueData, memberData, bookData] = await Promise.all([
      axios.get(`${API_URL}/api/issues`, { headers }),
      axios.get(`${API_URL}/api/members`, { headers }),
      axios.get(`${API_URL}/api/books?limit=100`, { headers })
    ]);
    setIssues(issueData.data.issues || []);
    setMembers(memberData.data.members || []);
    setBooks(bookData.data.books || []);
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load().catch((error) => setMessage(error.response?.data?.message || "Failed to load circulation data")); }, []);

  const issueBook = async (event) => {
    event.preventDefault();
    try {
      await axios.post(`${API_URL}/api/issues`, form, { headers });
      setMessage("Book issued successfully");
      setForm({ memberId: "", bookId: "", dueDate: getDateInputValue(14) });
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Issue failed");
    }
  };

  const act = async (id, action) => {
    try {
      await axios.put(`${API_URL}/api/issues/${action}/${id}`, {}, { headers });
      setMessage(action === "return" ? "Book returned successfully" : "Fine marked as paid");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="circulation-page">
      <h1>Issue & Return</h1>
      {message && <div className="circulation-message">{message}</div>}
      <form className="issue-form" onSubmit={issueBook}>
        <h2>Issue a Book</h2>
        <select value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
          <option value="">Select member</option>
          {members.map((member) => <option key={member._id} value={member._id}>{member.name} ({member.memberId})</option>)}
        </select>
        <select value={form.bookId} onChange={(e) => setForm({ ...form, bookId: e.target.value })} required>
          <option value="">Select available book</option>
          {books.filter((book) => book.availableCopies > 0).map((book) => <option key={book._id} value={book._id}>{book.title} ({book.availableCopies} available)</option>)}
        </select>
        <input type="date" min={getDateInputValue(1)} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
        <button type="submit">Issue Book</button>
      </form>

      <div className="issue-table-card">
        <h2>All Transactions</h2>
        <div className="issue-table-wrapper">
          <table>
            <thead><tr><th>Book</th><th>Member</th><th>Due Date</th><th>Status</th><th>Fine</th><th>Actions</th></tr></thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td>{issue.book?.title || "Unknown"}</td>
                  <td>{issue.member?.name || "Unknown"}</td>
                  <td>{new Date(issue.dueDate).toLocaleDateString()}</td>
                  <td><span className={`issue-status ${issue.status}`}>{issue.status}</span></td>
                  <td>{issue.fineAmount || 0}</td>
                  <td>
                    {issue.status !== "returned" && <button onClick={() => act(issue._id, "return")}>Return</button>}
                    {issue.fineAmount > 0 && !issue.finePaid && <button onClick={() => act(issue._id, "pay-fine")}>Mark Paid</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Circulation;
