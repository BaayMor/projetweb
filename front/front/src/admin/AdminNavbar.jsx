import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/frontend_assets/assets";

const AdminNavbar = ({ onLogout }) => {
  return (
    <header className="admin-navbar">
      <div className="admin-navbar__brand">
        <img src={assets.logo} alt="Logo" className="admin-navbar__logo" />
        <span>Zone admin</span>
      </div>
      <div className="admin-navbar__right">
        <Link to="/" className="admin-navbar__home">
          Retour site
        </Link>
        <img
          src={assets.profile_icon}
          alt="Admin profil"
          className="admin-navbar__avatar"
        />
        <button className="admin-navbar__logout" onClick={onLogout}>
          Se déconnecter
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;

