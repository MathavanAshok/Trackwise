import { useState, useEffect } from "react";
import { expenseAPI, incomeAPI } from "../utils/api";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, BarElement, LineElement, PointElement, Filler } from "chart.js";
import { Doughnut, Bar, Line } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, BarElement, LineElement, PointElement, Filler);

const COLORS = ['#2a78d6','#1baf7a','#eda100','#4a3aa7','#e34948','#e87ba4','#eb6834','#898781'];

export default function Stats() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear]   = useState(now.getFullYear());

  const [categoryData, setCategoryData] = useState([]);
  const [monthlyData,  setMonthlyData]  = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [totalIncome,  setTotalIncome]  = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchStats(); }, [month, year]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [catRes, expTotal, incTotal] = await Promise.all([
        expenseAPI.getCategorySummary(month, year),
        expenseAPI.getMonthlyTotal(month, year),
        incomeAPI.getMonthlyTotal(month, year),
      ]);
      setCategoryData(catRes.data || []);
      setTotalExpense(Number(expTotal.data.total || 0));
      setTotalIncome(Number(incTotal.data.total  || 0));

      // Fetch last 6 months for trend chart
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(year, month - 1 - i, 1);
        months.push({ month: d.getMonth() + 1, year: d.getFullYear(),
          label: d.toLocaleString("default", { month: "short" }) });
      }
      const trends = await Promise.all(
        months.map(async (m) => {
          const [exp, inc] = await Promise.all([
            expenseAPI.getMonthlyTotal(m.month, m.year),
            incomeAPI.getMonthlyTotal(m.month, m.year),
          ]);
          return {
            label: m.label,
            expense: Number(exp.data.total || 0),
            income:  Number(inc.data.total || 0),
          };
        })
      );
      setMonthlyData(trends);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const savings    = totalIncome - totalExpense;
  const savingsPct = totalIncome > 0
    ? Math.round((savings / totalIncome) * 100) : 0;
  const topCategory = categoryData[0] || null;
  const monthName  = new Date(year, month - 1)
    .toLocaleString("default", { month: "long" });

  if (loading) return <div className="loading">Loading analytics...</div>;

  // ── chart configs ──────────────────────────────────────
  const donutData = {
    labels: categoryData.map(c => c.category),
    datasets: [{
      data: categoryData.map(c => Number(c.total)),
      backgroundColor: COLORS,
      borderWidth: 3,
      borderColor: "#111827",
      hoverOffset: 6,
    }],
  };

  const barData = {
    labels: categoryData.map(c => c.category),
    datasets: [{
      data: categoryData.map(c => Number(c.total)),
      backgroundColor: COLORS,
      borderRadius: 4,
      borderSkipped: false,
    }],
  };

  const lineData = {
    labels: monthlyData.map(m => m.label),
    datasets: [
      {
        label: "Income",
        data: monthlyData.map(m => m.income),
        borderColor: "#2a78d6",
        backgroundColor: "rgba(42,120,214,0.08)",
        borderWidth: 2,
        pointRadius: 4,
        pointBackgroundColor: "#2a78d6",
        fill: false,
        tension: 0.4,
      },
      {
        label: "Expenses",
        data: monthlyData.map(m => m.expense),
        borderColor: "#e34948",
        backgroundColor: "rgba(227,73,72,0.06)",
        borderWidth: 2,
        borderDash: [5, 4],
        pointRadius: 4,
        pointBackgroundColor: "#e34948",
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const gridColor  = "rgba(255,255,255,0.07)";
  const tickColor  = "#898781";
  const noLegend  = { plugins: { legend: { display: false } } };
  const axisStyle  = {
    x: { ticks: { color: tickColor, font: { size: 11 } }, grid: { color: gridColor } },
    y: { ticks: { color: tickColor, font: { size: 11 },
           callback: v => "₹" + (v / 1000).toFixed(0) + "k" },
         grid: { color: gridColor } },
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>Analytics</h2>
          <p>{monthName} {year} — financial overview</p>
        </div>
        <div className="month-selector">
          <select value={month} onChange={e => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2024, i).toLocaleString("default", { month: "long" })}
              </option>
            ))}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {categoryData.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>No expense data for {monthName} {year}. Add some expenses to see analytics!</p>
        </div>
      ) : (
        <>
          {/* Row 1: Donut + Line */}
          <div className="dashboard-grid" style={{ marginBottom: 16 }}>
            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 12 }}>
                Spending by category
              </p>
              {/* Legend */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
                {categoryData.map((c, i) => (
                  <span key={c.category} style={{ display: "flex", alignItems: "center",
                    gap: 5, fontSize: 12, color: "var(--text-secondary)" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2,
                      background: COLORS[i % COLORS.length], display: "inline-block" }} />
                    {c.category}
                  </span>
                ))}
              </div>
              <div style={{ position: "relative", height: 220 }}>
                <Doughnut data={donutData} options={{
                  responsive: true, maintainAspectRatio: false,
                  cutout: "68%",
                  plugins: {
                    legend: { display: false },
                    tooltip: { callbacks: {
                      label: ctx => " ₹" + ctx.parsed.toLocaleString("en-IN") +
                        " (" + Math.round(ctx.parsed / totalExpense * 100) + "%)"
                    }}
                  }
                }} />
              </div>
            </div>

            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 8 }}>
                Income vs expenses — last 6 months
              </p>
              <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                {[["Income","#2a78d6"],["Expenses","#e34948"]].map(([l, c]) => (
                  <span key={l} style={{ display: "flex", alignItems: "center",
                    gap: 5, fontSize: 12, color: "var(--text-secondary)" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2,
                      background: c, display: "inline-block" }} />
                    {l}
                  </span>
                ))}
              </div>
              <div style={{ position: "relative", height: 220 }}>
                <Line data={lineData} options={{
                  responsive: true, maintainAspectRatio: false,
                  scales: axisStyle, ...noLegend,
                  plugins: { ...noLegend.plugins,
                    tooltip: { callbacks: {
                      label: ctx => " ₹" + ctx.parsed.y.toLocaleString("en-IN")
                    }}
                  }
                }} />
              </div>
            </div>
          </div>

          {/* Row 2: Bar + Budget health */}
          <div className="dashboard-grid" style={{ marginBottom: 16 }}>
            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 12 }}>
                Category breakdown
              </p>
              <div style={{ position: "relative", height: categoryData.length * 36 + 40 }}>
                <Bar data={barData} options={{
                  responsive: true, maintainAspectRatio: false,
                  indexAxis: "y",
                  scales: {
                    x: { ticks: { color: tickColor, font: { size: 10 },
                           callback: v => "₹" + (v/1000).toFixed(0) + "k" },
                         grid: { color: gridColor } },
                    y: { ticks: { color: tickColor, font: { size: 11 } },
                         grid: { display: false } },
                  },
                  ...noLegend,
                  plugins: { ...noLegend.plugins,
                    tooltip: { callbacks: {
                      label: ctx => " ₹" + ctx.parsed.x.toLocaleString("en-IN")
                    }}
                  }
                }} />
              </div>
            </div>

            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>
                Spending share
              </p>
              <p style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 16 }}>
                Each category as % of total spend
              </p>
              <div>
                {categoryData.map((c, i) => {
                  const pct = Math.round((Number(c.total) / totalExpense) * 100);
                  const color = COLORS[i % COLORS.length];
                  return (
                    <div key={c.category} style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between",
                        fontSize: 12, marginBottom: 5 }}>
                        <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                          {c.category}
                        </span>
                        <span style={{ color: "var(--text-secondary)" }}>
                          ₹{Number(c.total).toLocaleString("en-IN")} · {pct}%
                        </span>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.08)",
                        borderRadius: 999, height: 7 }}>
                        <div style={{ width: `${pct}%`, height: 7,
                          borderRadius: 999, background: color,
                          transition: "width 0.4s" }} />
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Financial health score */}
            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 500,
                color: "var(--text-primary)", marginBottom: 16 }}>
                Financial health
              </p>
              {[
                {
                  label: "Savings rate",
                  value: savingsPct,
                  target: 30,
                  color: savingsPct >= 30 ? "#1baf7a" : "#eda100",
                  desc: savingsPct >= 30
                    ? "Excellent! Above 30% target"
                    : `Target: 30% — save ₹${Math.max(0,
                        Math.round(totalIncome * 0.3 - savings)
                      ).toLocaleString("en-IN")} more`,
                },
                {
                  label: "Expense ratio",
                  value: totalIncome > 0
                    ? Math.round((totalExpense / totalIncome) * 100) : 0,
                  target: 70,
                  color: totalIncome > 0 &&
                    (totalExpense / totalIncome) <= 0.7
                    ? "#1baf7a" : "#e34948",
                  desc: totalIncome > 0 &&
                    (totalExpense / totalIncome) <= 0.7
                    ? "Good — expenses under 70%"
                    : "High — try to reduce spending",
                },
                {
                  label: "Categories tracked",
                  value: Math.min(100,
                    Math.round((categoryData.length / 5) * 100)),
                  target: 100,
                  color: "#2a78d6",
                  desc: `${categoryData.length} categories this month`,
                },
              ].map((item) => (
                <div key={item.label} style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13, marginBottom: 6 }}>
                    <span style={{ color: "var(--text-primary)",
                      fontWeight: 500 }}>{item.label}</span>
                    <span style={{ color: item.color, fontWeight: 500 }}>
                      {item.value}%
                    </span>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.07)",
                    borderRadius: 999, height: 8, marginBottom: 4 }}>
                    <div style={{
                      width: `${Math.min(100, item.value)}%`,
                      height: 8, borderRadius: 999,
                      background: item.color,
                      transition: "width 0.6s ease",
                    }} />
                  </div>
                  <p style={{ fontSize: 11, color: "var(--text-muted)",
                    margin: 0 }}>{item.desc}</p>
                </div>
              ))}

              {/* Overall score */}
              <div style={{ background: "rgba(255,255,255,0.04)",
                borderRadius: 12, padding: 16, marginTop: 8,
                textAlign: "center" }}>
                {(() => {
                  const score = Math.round(
                    (Math.min(savingsPct / 30, 1) * 40) +
                    (totalIncome > 0
                      ? Math.min(
                          (1 - totalExpense / totalIncome) / 0.3, 1) * 40
                      : 0) +
                    (Math.min(categoryData.length / 5, 1) * 20)
                  );
                  const grade = score >= 80 ? "A"
                    : score >= 60 ? "B"
                    : score >= 40 ? "C" : "D";
                  const gradeColor = score >= 80 ? "#1baf7a"
                    : score >= 60 ? "#2a78d6"
                    : score >= 40 ? "#eda100" : "#e34948";
                  return (
                    <>
                      <p style={{ fontSize: 11, color: "var(--text-muted)",
                        marginBottom: 4 }}>Financial health score</p>
                      <p style={{ fontSize: 36, fontWeight: 500,
                        color: gradeColor, margin: 0 }}>{score}/100</p>
                      <p style={{ fontSize: 20, fontWeight: 500,
                        color: gradeColor, margin: "4px 0 0" }}>
                        Grade: {grade}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>
        </>
      )}
    </div>
  );
}
       