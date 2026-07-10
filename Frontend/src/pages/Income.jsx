import { useState, useEffect } from "react";
import { incomeAPI } from "../utils/api";

const SOURCES = ["Salary","Freelance","Business","Investment","Gift","Other"];
const today = () => new Date().toISOString().split("T")[0];

export default function Income() {
  const [incomes, setIncomes]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:"", amount:"", source:"Salary", incomeDate:today(), description:"" });
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => { fetchIncomes(); }, []);

  const fetchIncomes = async () => {
    try { const res = await incomeAPI.getAll(); setIncomes(res.data || []); }
    catch(e) { console.error(e); } finally { setLoading(false); }
  };

  const resetForm = () => {
    setForm({ title:"", amount:"", source:"Salary", incomeDate:today(), description:"" });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await incomeAPI.add(form);
      await fetchIncomes();
      setShowForm(false);
      resetForm();
    } catch { setError("Failed to save. Try again."); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this income?")) return;
    await incomeAPI.delete(id);
    setIncomes(incomes.filter(i => i.id !== id));
  };

  const total = incomes.reduce((s, i) => s + Number(i.amount), 0);

  const sourceIcon = (source) => {
    const icons = { Salary:"💼", Freelance:"💻", Business:"🏢", Investment:"📈", Gift:"🎁", Other:"💵" };
    return icons[source] || "💵";
  };

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Income</h2>
          <p>{incomes.length} records • Total: ₹{total.toLocaleString("en-IN")}</p>
        </div>
        <button className="btn-add" onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Income
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Add Income</h3>
            <form onSubmit={handleSubmit}>
              <input type="text" placeholder="Title (e.g. July Salary)" required
                value={form.title} onChange={e => setForm({...form, title:e.target.value})} />
              <input type="number" placeholder="Amount (₹)" min="1" step="0.01" required
                value={form.amount} onChange={e => setForm({...form, amount:e.target.value})} />
              <select value={form.source} onChange={e => setForm({...form, source:e.target.value})}>
                {SOURCES.map(s => <option key={s}>{s}</option>)}
              </select>
              <label className="modal-label">Date</label>
              <input type="date" required value={form.incomeDate}
                onChange={e => setForm({...form, incomeDate:e.target.value})} />
              <textarea placeholder="Description (optional)" rows={2}
                value={form.description} onChange={e => setForm({...form, description:e.target.value})} />
              {error && <div className="error-box">{error}</div>}
              <div className="modal-buttons">
                <button type="button" className="btn-cancel"
                  onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>
                  {saving ? "Saving..." : "Add Income"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading">Loading income...</div>
      ) : incomes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💰</div>
          <p>No income recorded yet. Add your first income!</p>
        </div>
      ) : (
        <div className="expense-list">
          {incomes.map(inc => (
            <div key={inc.id} className="expense-item">
              <div className="expense-left">
                <div className="expense-icon" style={{background:"rgba(6,78,59,0.3)"}}>
                  {sourceIcon(inc.source)}
                </div>
                <div>
                  <div className="expense-title">{inc.title}</div>
                  <div className="expense-meta">
                    {inc.source} • {new Date(inc.incomeDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="expense-right">
                <div className="expense-amount" style={{color:"#34d399"}}>
                  +₹{Number(inc.amount).toLocaleString("en-IN")}
                </div>
                <button className="icon-btn" onClick={() => handleDelete(inc.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}