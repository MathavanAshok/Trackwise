import { useState, useEffect } from "react";
import { expenseAPI, incomeAPI, goalAPI } from "../utils/api";

export default function Dashboard() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year  = now.getFullYear();
  const monthName = now.toLocaleString("default", { month: "long" });

  const [totalExpense, setTotalExpense]       = useState(0);
  const [totalIncome, setTotalIncome]         = useState(0);
  const [goals, setGoals]                     = useState([]);
  const [categorySummary, setCategorySummary] = useState([]);
  const [loading, setLoading]                 = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [expTotal, incTotal, goalsRes, catRes] = await Promise.all([
          expenseAPI.getMonthlyTotal(month, year),
          incomeAPI.getMonthlyTotal(month, year),
          goalAPI.getAll(),
          expenseAPI.getCategorySummary(month, year),
        ]);
        setTotalExpense(Number(expTotal.data.total  || 0));
        setTotalIncome(Number(incTotal.data.total   || 0));
        setGoals(goalsRes.data   || []);
        setCategorySummary(catRes.data || []);
      } catch (e) {
        console.error("Dashboard error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const savings = totalIncome - totalExpense;

  if (loading) return <div className="loading">Loading your finances...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>{monthName} {year} overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header"><p>Total Income</p><span>📈</span></div>
          <div className="amount green">₹{totalIncome.toLocaleString("en-IN")}</div>
          <div className="sub">{monthName} earnings</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header"><p>Total Expenses</p><span>📉</span></div>
          <div className="amount red">₹{totalExpense.toLocaleString("en-IN")}</div>
          <div className="sub">{monthName} spending</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header"><p>Net Savings</p><span>💎</span></div>
          <div className={`amount ${savings >= 0 ? "blue" : "orange"}`}>
            ₹{Math.abs(savings).toLocaleString("en-IN")}
          </div>
          <div className="sub">{savings >= 0 ? "You're in the green!" : "Spending exceeds income"}</div>
        </div>
      </div>

        <div className="card">
          <h3>Goals Progress</h3>
          {goals.length === 0 ? (
            <p style={{color:"#6b7280",fontSize:"14px"}}>No goals yet. Go to Goals to add one!</p>
          ) : goals.slice(0,4).map(goal => {
            const pct = Math.min(100, Math.round(
              (Number(goal.savedAmount) / Number(goal.targetAmount)) * 100));
            return (
              <div className="progress-item" key={goal.id}>
                <div className="progress-label">
                  <span>{goal.name}</span>
                  <span>{pct}%</span>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${pct >= 100 ? "yellow" : "blue"}`}
                    style={{width:`${pct}%`}} />
                </div>
                <div className="progress-sub">
                  ₹{Number(goal.savedAmount).toLocaleString()} of{" "}
                  ₹{Number(goal.targetAmount).toLocaleString()} •{" "}
                  Due {new Date(goal.deadline).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
  );
}