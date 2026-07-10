import { useState, useEffect } from "react";
import { goalAPI } from "../utils/api";

export default function Goals() {
  const [goals, setGoals]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [showAddSavings, setShowAddSavings] = useState(null);
  const [form, setForm]               = useState({ name:"", targetAmount:"", deadline:"" });
  const [savingsAmount, setSavingsAmount]   = useState("");
  const [saving, setSaving]           = useState(false);

  useEffect(() => { fetchGoals(); }, []);

  const fetchGoals = async () => {
    try { const res = await goalAPI.getAll(); setGoals(res.data || []); }
    catch(e) { console.error(e); } finally { setLoading(false); }
  };

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await goalAPI.add(form); await fetchGoals(); setShowForm(false); setForm({name:"",targetAmount:"",deadline:""}); }
    catch(err) { console.error(err); } finally { setSaving(false); }
  };

  const handleAddSavings = async (goalId) => {
    if (!savingsAmount) return;
    try { await goalAPI.updateSaved(goalId, savingsAmount); await fetchGoals(); setShowAddSavings(null); setSavingsAmount(""); }
    catch(err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this goal?")) return;
    await goalAPI.delete(id); setGoals(goals.filter(g => g.id !== id));
  };

  const daysLeft = (deadline) => Math.ceil((new Date(deadline) - new Date()) / 86400000);

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Savings Goals</h2>
          <p>Track your financial milestones</p>
        </div>
        <button className="btn-add" onClick={() => setShowForm(true)}>+ New Goal</button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New Goal</h3>
            <form onSubmit={handleAdd}>
              <input type="text" placeholder="Goal name (e.g. Emergency Fund)" required value={form.name} onChange={e => setForm({...form, name:e.target.value})} />
              <input type="number" placeholder="Target amount (₹)" min="1" required value={form.targetAmount} onChange={e => setForm({...form, targetAmount:e.target.value})} />
              <label className="modal-label">Target deadline</label>
              <input type="date" required value={form.deadline} onChange={e => setForm({...form, deadline:e.target.value})} />
              <div className="modal-buttons">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>{saving?"Creating...":"Create Goal"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading goals...</div>
      : goals.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🏆</div><p>No goals yet. Set your first financial goal!</p></div>
      ) : (
        <div className="goals-grid">
          {goals.map(goal => {
            const pct  = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const days = daysLeft(goal.deadline);
            const done = pct >= 100;
            return (
              <div key={goal.id} className="goal-card">
                <div className="goal-card-header">
                  <div>
                    <h3>{goal.name}</h3>
                    <p>{days > 0 ? `${days} days left` : "Deadline passed"} • {new Date(goal.deadline).toLocaleDateString()}</p>
                  </div>
                  <span style={{fontSize:"28px"}}>{done ? "🏆" : "🎯"}</span>
                </div>
                <div className="progress-label">
                  <span>Progress</span>
                  <span style={{color: done ? "#fbbf24":"#34d399", fontWeight:700}}>{pct}%</span>
                </div>
                <div className="progress-track" style={{marginBottom:"12px"}}>
                  <div className={`progress-fill ${done?"yellow":"green"}`} style={{width:`${pct}%`}} />
                </div>
                <div className="goal-amounts">
                  <span>Saved: <strong>₹{Number(goal.savedAmount).toLocaleString()}</strong></span>
                  <span>Target: <strong>₹{Number(goal.targetAmount).toLocaleString()}</strong></span>
                </div>

                {showAddSavings === goal.id ? (
                  <div className="savings-input-row">
                    <input type="number" placeholder="Amount to add" min="1" value={savingsAmount} onChange={e => setSavingsAmount(e.target.value)} />
                    <button className="btn-confirm" onClick={() => handleAddSavings(goal.id)}>Add</button>
                    <button className="btn-x" onClick={() => setShowAddSavings(null)}>✕</button>
                  </div>
                ) : (
                  <div className="goal-actions">
                    {!done && <button className="btn-add-savings" onClick={() => setShowAddSavings(goal.id)}>+ Add Savings</button>}
                    <button className="btn-delete" onClick={() => handleDelete(goal.id)}>🗑️</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}