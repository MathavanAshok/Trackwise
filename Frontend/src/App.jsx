import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Income from "./pages/Income";
import Budget from "./pages/Budget";
import Goals from "./pages/Goals";
import Stats from "./pages/Stats";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { AuthContext } from "./context/AuthContext";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [loading, setLoading] = useState(true); // ← KEY FIX

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setUser(JSON.parse(userData));
      setPage("dashboard");
    } else {
      setPage("login");
    }
    setLoading(false); // ← done checking
  }, []);

  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setPage("dashboard");
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setPage("login");
  };

  // ← Show nothing while checking localStorage
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}>
          <span style={{ fontSize: 40 }}>💰</span>
          <p style={{
            color: "#475569",
            fontSize: 14,
            animation: "pulse 1.5s infinite",
          }}>
            Loading TrackWise...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthContext.Provider value={{ user, login, logout }}>
        {page === "login"
          ? <Login onSwitchToRegister={() => setPage("register")} />
          : <Register onSwitchToLogin={() => setPage("login")} />}
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <div className="app-layout">
        <Sidebar currentPage={page} onNavigate={setPage} />
        <div className="main-content">
          <Navbar onLogout={logout} />
          <main>
            {page === "dashboard" && <Dashboard />}
            {page === "expenses"  && <Expenses />}
            {page === "income"    && <Income />}
            {page === "budget"    && <Budget />}
            {page === "goals"     && <Goals />}
            {page === "stats"     && <Stats />}
          </main>
        </div>
      </div>
    </AuthContext.Provider>
  );
}