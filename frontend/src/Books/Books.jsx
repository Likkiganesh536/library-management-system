
import { useEffect, useState } from "react";
import axios from "axios";
import "./Books.css";

function Books() {
  const API_URL = import.meta.env.VITE_API_URL;

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    author: "",
    isbn: "",
    category: "",
    publisher: "",
    publishedYear: "",
    totalCopies: 1,
    coverImage: "",
    shelfLocation: ""
  };

  const [form, setForm] = useState(emptyForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/api/books?q=${encodeURIComponent(search)}&limit=100`,
        { headers: getHeaders() }
      );
      setBooks(response.data.books);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/categories`,
        { headers: getHeaders() }
      );
      setCategories(response.data.categories || []);
    } catch (err) {
      console.error("Category loading error:", err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBooks();
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        publishedYear: form.publishedYear
          ? Number(form.publishedYear)
          : undefined,
        totalCopies: Number(form.totalCopies)
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/api/books/${editingId}`,
          payload,
          { headers: getHeaders() }
        );
        alert("Book updated successfully");
      } else {
        await axios.post(
          `${API_URL}/api/books`,
          payload,
          { headers: getHeaders() }
        );
        alert("Book added successfully");
      }

      setForm(emptyForm);
      setEditingId(null);
      fetchBooks();

    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title || "",
      author: book.author || "",
      isbn: book.isbn || "",
      category: book.category?._id || "",
      publisher: book.publisher || "",
      publishedYear: book.publishedYear || "",
      totalCopies: book.totalCopies || 1,
      coverImage: book.coverImage || "",
      shelfLocation: book.shelfLocation || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      await axios.delete(
        `${API_URL}/api/books/${id}`,
        { headers: getHeaders() }
      );
      alert("Book deleted successfully");
      fetchBooks();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete book");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="books-page">
      <h1>Books Management</h1>
      <p>Manage your library book collection.</p>

      <form className="book-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Book" : "Add New Book"}</h2>

        <div className="form-grid">
          <input name="title" placeholder="Book Title"
            value={form.title} onChange={handleChange} required />

          <input name="author" placeholder="Author"
            value={form.author} onChange={handleChange} required />

          <input name="isbn" placeholder="ISBN"
            value={form.isbn} onChange={handleChange} required />

          <select name="category" value={form.category}
            onChange={handleChange} required>
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          <input name="publisher" placeholder="Publisher"
            value={form.publisher} onChange={handleChange} />

          <input name="publishedYear" type="number"
            placeholder="Published Year"
            value={form.publishedYear} onChange={handleChange} />

          <input name="totalCopies" type="number" min="1"
            placeholder="Total Copies"
            value={form.totalCopies} onChange={handleChange} required />

          <input name="shelfLocation" placeholder="Shelf Location"
            value={form.shelfLocation} onChange={handleChange} />

          <input name="coverImage" placeholder="Cover Image URL"
            value={form.coverImage} onChange={handleChange} />
        </div>

        <button type="submit">
          {editingId ? "Update Book" : "Add Book"}
        </button>

        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      <div className="books-list">
        <h2>All Books ({books.length})</h2>

        <input
          className="search-input"
          placeholder="Search by title, author or ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchBooks();
          }}
        />
        <button onClick={fetchBooks}>Search</button>

        {error && <p className="books-error">{error}</p>}

        {loading ? (
          <p>Loading books...</p>
        ) : books.length === 0 ? (
          <p>No books found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Category</th>
                  <th>Total</th>
                  <th>Available</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn}</td>
                    <td>{book.category?.name || "Unassigned"}</td>
                    <td>{book.totalCopies}</td>
                    <td>{book.availableCopies ?? "Unknown"}</td>
                    <td>
                      <button onClick={() => handleEdit(book)}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(book._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Books;
