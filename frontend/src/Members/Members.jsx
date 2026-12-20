
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./Members.css";

function Members() {
  const API_URL = import.meta.env.VITE_API_URL;

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    memberId: "",
    isActive: true
  };

  const [form, setForm] = useState(emptyForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  // Fetch members
  const fetchMembers = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/api/members`,
        { headers: getHeaders() }
      );

      setMembers(response.data.members || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load members."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchMembers();
  }, []);

  // Search members
  const filteredMembers = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return members;

    return members.filter((member) =>
      [
        member.name,
        member.email,
        member.memberId,
        member.phone
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      )
    );
  }, [members, search]);

  const activeMembers = members.filter(
    (member) => member.isActive
  ).length;

  const inactiveMembers = members.length - activeMembers;

  // Input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  // Edit member
  const handleEdit = (member) => {
    setEditingId(member._id);

    setForm({
      name: member.name || "",
      email: member.email || "",
      phone: member.phone || "",
      memberId: member.memberId || "",
      isActive: Boolean(member.isActive)
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Update member
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingId) return;

    try {
      setSaving(true);

      await axios.put(
        `${API_URL}/api/members/${editingId}`,
        form,
        { headers: getHeaders() }
      );

      alert("Member updated successfully!");

      setEditingId(null);
      setForm(emptyForm);

      await fetchMembers();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update member."
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  // Delete member
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this member?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/api/members/${id}`,
        { headers: getHeaders() }
      );

      alert("Member deleted successfully!");

      if (editingId === id) {
        cancelEdit();
      }

      await fetchMembers();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete member."
      );
    }
  };

  return (
    <div className="members-page">

      {/* Page Heading */}
      <div className="members-heading">
        <div>
          <h1>Members Management</h1>
          <p>Manage and monitor your library members.</p>
        </div>

        <button
          className="members-refresh-btn"
          onClick={fetchMembers}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="members-stats">

        <div className="member-stat-card">
          <div className="member-stat-icon blue">👥</div>
          <div>
            <p>Total Members</p>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="member-stat-card">
          <div className="member-stat-icon green">✓</div>
          <div>
            <p>Active Members</p>
            <h2>{activeMembers}</h2>
          </div>
        </div>

        <div className="member-stat-card">
          <div className="member-stat-icon orange">⏸</div>
          <div>
            <p>Inactive Members</p>
            <h2>{inactiveMembers}</h2>
          </div>
        </div>

      </div>

      {/* Edit Form */}
      {editingId && (
        <form className="member-form" onSubmit={handleSubmit}>
          <h2>Edit Member Details</h2>

          <div className="member-form-grid">

            <div className="member-field">
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="member-field">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="member-field">
              <label>Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="member-field">
              <label>Member ID</label>
              <input
                name="memberId"
                value={form.memberId}
                onChange={handleChange}
              />
            </div>

          </div>

          <label className="member-checkbox">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
            />
            Active Member
          </label>

          <div className="member-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Update Member"}
            </button>

            <button type="button" onClick={cancelEdit}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Members List */}
      <section className="members-list-card">

        <div className="members-list-heading">
          <div>
            <h2>All Members</h2>
            <p>{filteredMembers.length} members found</p>
          </div>
        </div>

        <input
          className="members-search"
          type="search"
          placeholder="Search by name, email, phone or Member ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && (
          <div className="members-error">{error}</div>
        )}

        {loading ? (
          <p className="members-message">Loading members...</p>
        ) : filteredMembers.length === 0 ? (
          <p className="members-message">No members found.</p>
        ) : (
          <div className="members-table-wrapper">
            <table className="members-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Member ID</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member._id}>
                    <td>
                      <strong>{member.name}</strong>
                    </td>

                    <td>{member.memberId || "—"}</td>

                    <td>{member.email}</td>

                    <td>{member.phone || "—"}</td>

                    <td>
                      <span
                        className={
                          member.isActive
                            ? "member-status active"
                            : "member-status inactive"
                        }
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="member-actions">
                      <button
                        className="member-edit-btn"
                        onClick={() => handleEdit(member)}
                      >
                        Edit
                      </button>

                      <button
                        className="member-delete-btn"
                        onClick={() => handleDelete(member._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>
    </div>
  );
}

export default Members;
