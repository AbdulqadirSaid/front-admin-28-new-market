import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import links from "./Links";

const Sidebar = () => {
  const [userRole, setUserRole] = useState("Customer"); // Default: Customer
  const navigate = useNavigate();

  // 1. Check user role from localStorage (set during login)
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const { role } = JSON.parse(userData);

      // 2. Convert backend role to match your links.js keys
      let roleKey;
      switch (role) {
        case "ADMIN":
          roleKey = "Admin";
          break;
        case "MARKET_OWNER":
          roleKey = "Owner";
          break;
        default:
          roleKey = "Customer"; // Default fallback
      }

      setUserRole(roleKey);
    }
  }, []);

  // 3. Use the role to get correct links (defaults to Customer)
  const roleLinks = links[userRole] || links["Customer"];

  const getIconClass = (iconName) => `bi-${iconName}`;

  // 4. Logout handler
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("marketId"); // if stored
    navigate("/"); // back to login
  };

  return (
    <nav
      style={{
        width: "240px",
        minHeight: "calc(100vh - 112px)",
        background: "linear-gradient(180deg, #0d1b2a 0%, #1b263b 100%)",
        boxShadow: "2px 0 10px rgba(11, 38, 71, 0.8)",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <h5
        style={{
          fontWeight: "700",
          fontSize: "1.3rem",
          color: "#00d8ff",
          marginBottom: "1.5rem",
        }}
      >
        Main Navigation
      </h5>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, flexGrow: 1 }}>
        {roleLinks.map((linkItem, index) => (
          <li key={index} style={{ marginBottom: "1rem" }}>
            <Link
              to={linkItem.path}
              style={{
                display: "flex",
                alignItems: "center",
                textDecoration: "none",
                color: "#00d8ff",
                fontWeight: "600",
                padding: "0.6rem 1rem",
                borderRadius: "8px",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#ffffff";
                e.currentTarget.style.color = "#0d1b2a";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#00d8ff";
              }}
            >
              <i
                className={getIconClass(linkItem.icon)}
                style={{ fontSize: "1.3rem", marginRight: "0.8rem" }}
              />
              {linkItem.label}
            </Link>
          </li>
        ))}

        {/* Logout Button */}
        <li style={{ marginTop: "auto" }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              border: "none",
              background: "transparent",
              color: "#00d8ff",
              fontWeight: "600",
              padding: "0.6rem 1rem",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.color = "#0d1b2a";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#00d8ff";
            }}
          >
            <i className="bi-box-arrow-right" style={{ fontSize: "1.3rem", marginRight: "0.8rem" }} />
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Sidebar;
