const navItems = [
  { id: "dashboard", icon: "🏠", label: "Dashboard" },
  { id: "expenses", icon: "💸", label: "Expenses" },
  { id: "income", icon: "💰", label: "Income" },
  { id: "budget", icon: "🎯", label: "Budget" },
  { id: "goals", icon: "🏆", label: "Goals" },
  { id: "stats", icon: "📊", label: "Analytics" },
];

export default function Sidebar({ currentPage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">💰</span>
        <div>
          <h1>TrackWise</h1>
          <p>Finance Manager</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button key={item.id} onClick={() => onNavigate(item.id)}
            className={`nav-btn ${currentPage === item.id ? "active" : ""}`}>
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">Helping you take control of your finances.</div>
    </aside>
  );
}