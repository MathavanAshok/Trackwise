import { useState, useEffect } from "react";
import { expenseAPI } from "../utils/api";

const CATEGORIES = ["Food","Transport","Shopping","Entertainment","Health","Education","Rent","Utilities","Travel","Other"];
const ICONS = { Food:"🍔", Transport:"🚗", Shopping:"🛍️", Health:"💊", Entertainment:"🎬", Travel:"✈️", Education:"📚", Rent:"🏠", Utilities:"💡", Other:"💼" };
const today = () => new Date().toISOString().split("T")[0];

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title:"", amount:"", category:"Food", expenseDate:today(), description:"" });
  const [filterCategory, setFilterCategory] = useState("All");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchExpenses(); }, []);

  const fetchExpenses = async () => {
    try { const res = await expenseAPI.getAll(); setExpenses(res.data || []); }
    catch(e) { console.error(e); } finally { setLoading(false); }
  };

  const resetForm = () => { setForm({ title:"", amount:"", category:"Food", expenseDate:today(), description:"" }); setEditing(null); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      if (editing) await expenseAPI.update(editing, form);
      else await expenseAPI.add(form);
      await fetchExpenses(); setShowForm(false); resetForm();
    } catch { setError("Failed to save. Try again."); } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    await expenseAPI.delete(id);
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const openEdit = (exp) => {
    setForm({ title:exp.title, amount:exp.amount, category:exp.category, expenseDate:exp.expenseDate, description:exp.description||"" });
    setEditing(exp.id); setShowForm(true);
  };

  const filtered = filterCategory === "All" ? expenses : expenses.filter(e => e.category === filterCategory);
  const total = filtered.reduce((s,e) => s + Number(e.amount), 0);

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Expenses</h2>
          <p>{filtered.length} records • Total: ₹{total.toLocaleString("en-IN")}</p>
        </div>
        <button className="btn-add" onClick={() => { resetForm(); setShowForm(true); }}>+ Add Expense</button>
      </div>

      <div className="filter-pills">
        {["All", ...CATEGORIES].map(cat => (
          <button key={cat} className={`pill ${filterCategory === cat ? "active" : ""}`} onClick={() => setFilterCategory(cat)}>{cat}</button>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editing ? "Edit Expense" : "Add Expense"}</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Title (e.g. Lunch at office)" required value={form.title} onChange={e => setForm({...form, title:e.target.value})} />
              <input type="number" placeholder="Amount (₹)" min="1" step="0.01" required value={form.amount} onChange={e => setForm({...form, amount:e.target.value})} />
              <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <label className="modal-label">Date</label>
              <input type="date" required value={form.expenseDate} onChange={e => setForm({...form, expenseDate:e.target.value})} />
              <textarea placeholder="Description (optional)" rows={2} value={form.description} onChange={e => setForm({...form, description:e.target.value})} />
              {error && <div className="error-box">{error}</div>}
              <div className="modal-buttons">
                <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Add"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading expenses...</div>
      : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">💸</div><p>No expenses found. Add your first one!</p></div>
      ) : (
        <div className="expense-list">
          {filtered.map(exp => (
            <div key={exp.id} className="expense-item">
              <div className="expense-left">
                <div className="expense-icon">{ICONS[exp.category] || "💼"}</div>
                <div>
                  <div className="expense-title">{exp.title}</div>
                  <div className="expense-meta">{exp.category} • {new Date(exp.expenseDate).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="expense-right">
                <div className="expense-amount">-₹{Number(exp.amount).toLocaleString("en-IN")}</div>
                <button className="icon-btn" onClick={() => openEdit(exp)}>✏️</button>
                <button className="icon-btn" onClick={() => handleDelete(exp.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}