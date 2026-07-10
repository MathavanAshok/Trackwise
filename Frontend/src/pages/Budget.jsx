import { useState, useEffect } from "react";
import { budgetAPI, expenseAPI } from "../utils/api";

const CATEGORIES = ["Food","Transport","Shopping","Entertainment","Health","Education","Rent","Utilities","Travel","Other"];

export default function Budget() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear]   = useState(now.getFullYear());
  const [budgets, setBudgets]   = useState([]);
  const [spentMap, setSpentMap] = useState({});
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category:"Food", monthlyLimit:"" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchData(); }, [month, year]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [budgetRes, catRes] = await Promise.all([
        budgetAPI.getMonthly(month, year),
        expenseAPI.getCategorySummary(month, year),
      ]);
      setBudgets(budgetRes.data || []);
      const map = {};
      (catRes.data || []).forEach(c => { map[c.category] = Number(c.total); });
      setSpentMap(map);
    } catch(e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSet = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await budgetAPI.set({...form, month, year}); await fetchData(); setShowForm(false); setForm({category:"Food", monthlyLimit:""}); }
    catch(err) { console.error(err); } finally { setSaving(false); }
  };

  const monthName = new Date(year, month-1).toLocaleString("default", {month:"long"});

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header" style={{marginBottom:0}}>
          <h2>Budget Planner</h2>
          <p>Set and track monthly spending limits</p>
        </div>
        <div style={{display:"flex", gap:"8px", alignItems:"center"}}>
          <div className="month-selector">
            <select value={month} onChange={e => setMonth(Number(e.target.value))}>
              {Array.from({length:12},(_,i) => <option key={i+1} value={i+1}>{new Date(2024,i).toLocaleString("default",{month:"long"})}</option>)}
            </select>
            <select value={year} onChange={e => setYear(Number(e.target.value))}>
              {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <button className="btn-add" onClick={() => setShowForm(true)}>+ Set Budget</button>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Set Budget for {monthName}</h3>
            <form onSubmit={handleSet}>
              <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <input type="number" placeholder="Monthly limit (₹)" min="1" required value={form.monthlyLimit} onChange={e => setForm({...form, monthlyLimit:e.target.value})} />
              <div className="modal-buttons">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-save" disabled={saving}>{saving ? "Saving..." : "Set Budget"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="loading">Loading budgets...</div>
      : budgets.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🎯</div><p>No budgets for {monthName} {year}. Add one to start tracking!</p></div>
      ) : (
        <div className="budget-grid">
          {budgets.map(budget => {
            const spent = spentMap[budget.category] || 0;
            const limit = Number(budget.monthlyLimit);
            const pct   = Math.min(100, Math.round((spent/limit)*100));
            const isOver    = spent > limit;
            const isWarning = pct >= 80 && !isOver;
            return (
              <div key={budget.id} className={`budget-card ${isOver?"over":isWarning?"warning":""}`}>
                <div className="budget-card-header">
                  <h3>{budget.category}</h3>
                  <div style={{display:"flex", gap:"6px", alignItems:"center"}}>
                    {isOver    && <span className="badge over">Over Budget!</span>}
                    {isWarning && <span className="badge warning">⚠️ 80%+ used</span>}
                    <button className="icon-btn" onClick={() => budgetAPI.delete(budget.id).then(fetchData)}>🗑️</button>
                  </div>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${isOver?"red":isWarning?"yellow":"green"}`} style={{width:`${pct}%`}} />
                </div>
                <div className="budget-amounts">
                  <span>Spent: <strong style={{color:isOver?"#f87171":"#fff"}}>₹{spent.toLocaleString()}</strong></span>
                  <span>Limit: <strong>₹{limit.toLocaleString()}</strong></span>
                </div>
                <div className={`budget-remaining ${isOver?"over":""}`}>
                  {isOver ? `₹${Math.abs(limit-spent).toLocaleString()} over budget` : `₹${(limit-spent).toLocaleString()} remaining`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}