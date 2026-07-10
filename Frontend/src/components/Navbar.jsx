import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Navbar({ onLogout }) {
  const { user } = useContext(AuthContext);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 15 ? "Good Afternoon" : hour < 18 ? "Good Evening" :"Welcome Back, Midnight Builder" ;

  return (
    <header className="navbar">
      <div className="navbar-greeting">
        <p>{greeting}</p>
        <h2>{user?.name} 👋</h2>
      </div>
      <div className="navbar-right">
        <div className="currency-badge">
          <p>Currency</p>
          <p>{user?.currency || "INR"}</p>
        </div>
        <button className="btn-logout" onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}