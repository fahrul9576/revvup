import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Sidebar({ isOpen, toggleSidebar, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeMenu, setActiveMenu] = useState("");
  const [role, setRole] = useState("user");

  useEffect(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      setRole(storedUser?.role || "user");
    } catch (error) {
      setRole("user");
    }
  }, [location.pathname]);

  const menus = useMemo(() => {
    if (role === "admin") {
      return [
        { name: "Dashboard", path: "/admin" },
        { name: "Data Mobil", path: "/admin#cars" },
        { name: "User", path: "/admin#users" },
        { name: "Jadwal", path: "/admin#schedules" },
        { name: "Trade-In", path: "/admin#tradeins" },
      ];
    }

    return [
      { name: "Home", path: "/" },
      { name: "Search", path: "/search" },
      { name: "Trade-in", path: "/tradein" },
      { name: "Schedul", path: "/jadwal" },
    ];
  }, [role]);

  useEffect(() => {
    if (location.pathname === "/admin") {
      setActiveMenu("Dashboard");
    } else if (location.pathname === "/") {
      setActiveMenu("Home");
    } else if (
      location.pathname === "/search" ||
      location.pathname === "/results" ||
      location.pathname.startsWith("/car/")
    ) {
      setActiveMenu("Search");
    } else if (
      location.pathname === "/tradein" ||
      location.pathname.startsWith("/tradein-result/")
    ) {
      setActiveMenu(role === "admin" ? "Trade-In" : "Trade-in");
    } else if (location.pathname === "/jadwal") {
      setActiveMenu(role === "admin" ? "Jadwal" : "Schedul");
    } else {
      setActiveMenu("");
    }
  }, [location.pathname, role]);

  const handleMenuClick = (menu) => {
    setActiveMenu(menu.name);

    if (menu.path.includes("#")) {
      navigate("/admin");

      setTimeout(() => {
        const id = menu.path.split("#")[1];
        document.getElementById(id)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

      return;
    }

    navigate(menu.path);
  };

  const handleLogoutClick = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    if (onLogout) {
      onLogout();
    } else {
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <div className={`sidebar ${isOpen ? "open" : "closed"}`}>
        <h1 className="logo">{isOpen ? "REVVUPCARS" : ""}</h1>

        <ul className="menu">
          {menus.map((menu) => (
            <li
              key={menu.name}
              className={activeMenu === menu.name ? "active" : ""}
              onClick={() => handleMenuClick(menu)}
            >
              {menu.name}
            </li>
          ))}
        </ul>

        {isOpen && (
          <div className="logout-section">
            <button className="logout-btn" onClick={handleLogoutClick}>
              Logout
            </button>
          </div>
        )}

        {isOpen && (
          <p className="footer">© 2026 revvup.com. All rights reserved.</p>
        )}
      </div>

      <button
        className={`toggle-btn ${isOpen ? "open" : "closed"}`}
        onClick={toggleSidebar}
      >
        {isOpen ? "⏴" : "⏵"}
      </button>
    </>
  );
}
