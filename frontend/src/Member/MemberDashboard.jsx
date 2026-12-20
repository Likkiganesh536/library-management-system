import { useEffect, useState } from "react";
import axios from "axios";
import "./MemberDashboard.css";

function BookCover({ book }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = book.coverImage?.trim();

  return (
    <div className="member-book-cover">
      {imageUrl && !imageFailed ? (
        <img
          src={imageUrl}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>Cover unavailable</span>
      )}
    </div>
  );
}

function MemberDashboard({ user }) {
  const API_URL = import.meta.env.VITE_API_URL;
  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const [bookData, loanData, reservationData] = await Promise.all([
      axios.get(`${API_URL}/api/books?limit=100`),
      axios.get(`${API_URL}/api/transactions/my`, { headers }),
      axios.get(`${API_URL}/api/reservations/my`, { headers })
    ]);
    setBooks(bookData.data.books || []);
    setLoans(loanData.data.issues || []);
    setReservations(reservationData.data.reservations || []);
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load().catch((error) => setMessage(error.response?.data?.message || "Unable to load member data")); }, []);

  const reserve = async (bookId) => {
    try { await axios.post(`${API_URL}/api/reservations`, { bookId }, { headers }); setMessage("Book reserved"); await load(); }
    catch (error) { setMessage(error.response?.data?.message || "Reservation failed"); }
  };
  const renew = async (id) => {
    try { await axios.put(`${API_URL}/api/transactions/${id}/renew`, {}, { headers }); setMessage("Loan renewed"); await load(); }
    catch (error) { setMessage(error.response?.data?.message || "Renewal failed"); }
  };
  const cancel = async (id) => {
    try { await axios.delete(`${API_URL}/api/reservations/${id}`, { headers }); setMessage("Reservation cancelled"); await load(); }
    catch (error) { setMessage(error.response?.data?.message || "Cancellation failed"); }
  };

  const filtered = books.filter((book) => `${book.title} ${book.author} ${book.isbn}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="member-dashboard">
      <header><div><h1>Member Dashboard</h1><p>Welcome, {user.name}</p></div></header>
      {message && <div className="member-message">{message}</div>}
      <section className="member-catalog">
        <h2>Search the Catalogue</h2>
        <input
          placeholder="Search title, author or ISBN"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="member-book-grid">
          {filtered.map((book) => (
            <article key={book._id}>
              <BookCover book={book} />
              <h3>{book.title}</h3>
              <p>{book.author}</p>
              <p>ISBN: {book.isbn}</p>
              <strong>
                {book.availableCopies > 0
                  ? `${book.availableCopies} available`
                  : "Currently issued"}
              </strong>
              {book.availableCopies === 0 && (
                <button onClick={() => reserve(book._id)}>Reserve</button>
              )}
            </article>
          ))}
        </div>
      </section>
      <section className="member-card"><h2>Current Loans</h2>{loans.filter((loan) => loan.status !== "returned").map((loan) => <div className="member-row" key={loan._id}><span><strong>{loan.book?.title}</strong><small>Due {new Date(loan.dueDate).toLocaleDateString()}</small></span><button onClick={() => renew(loan._id)} disabled={loan.renewCount >= 1}>Renew</button></div>)}</section>
      <section className="member-card"><h2>Reservations</h2>{reservations.map((reservation) => <div className="member-row" key={reservation._id}><span><strong>{reservation.book?.title}</strong><small>{reservation.status}</small></span>{reservation.status !== "fulfilled" && reservation.status !== "cancelled" && <button onClick={() => cancel(reservation._id)}>Cancel</button>}</div>)}</section>
    </div>
  );
}
export default MemberDashboard;
