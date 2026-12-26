
import { Search, Bell, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { getAdmin } from "../services/authService";

function Header({ onMenuClick }) {
  const [admin, setAdmin] = useState(getAdmin());

  useEffect(() => {
    const updateAdmin = () => {
      setAdmin(getAdmin());
    };

    window.addEventListener("storage", updateAdmin);
    window.addEventListener("adminProfileUpdated", updateAdmin);

    return () => {
      window.removeEventListener("storage", updateAdmin);
      window.removeEventListener("adminProfileUpdated", updateAdmin);
    };
  }, []);

  const adminName = admin?.name || "Administrator";

  const initials = adminName
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="top-header">
      <button className="mobile-menu" onClick={onMenuClick}>
        <Menu size={23} />
      </button>

      <div className="header-search">
        <Search size={19} />
        <input type="text" placeholder="Search anything..." />
      </div>

      <div className="header-actions">
        <button className="notification-button">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="profile">
          <div className="profile-avatar">{initials}</div>

          <div className="profile-info">
            <strong>{adminName}</strong>
            <span>{admin?.role || "Administrator"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
