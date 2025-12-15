import React, { useState, useContext } from 'react'; // <-- Ajout de useContext
import './navbar.css'
import { assets } from '../../assets/frontend_assets/assets'
import { Link } from 'react-router-dom'
import { StoreContext } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ setShowLogin }) => {
  
  const [menu, setMenu] = useState("home");
  const { getTotalCartAmount } = useContext(StoreContext); // <-- Maintenant useContext est défini
  const { isAuthenticated, logout } = useAuth();
  
  return (
    <div className='navbar'>
      <Link to="/">
        <img src={assets.logo} alt="Logo" className='logo' />
      </Link>
      
      <ul className='navbar-menu'>
        <Link 
          to="/" 
          onClick={() => setMenu("home")} 
          className={menu === "home" ? "active" : ""}
        >
          home
        </Link>
        <a 
          href='#explore-menu' 
          onClick={() => setMenu("menu")} 
          className={menu === "menu" ? "active" : ""}
        >
          menu
        </a>
        <a 
          href='#app-download' 
          onClick={() => setMenu("mobile-app")} 
          className={menu === "mobile-app" ? "active" : ""}
        >
          mobile-app
        </a>
        <a 
          href='#footer' 
          onClick={() => setMenu("contact-us")} 
          className={menu === "contact-us" ? "active" : ""}
        >
          contact us
        </a>
      </ul> 
      
      <div className='navbar-right'>
        <img src={assets.search_icon} alt="Search" />
        <div className='navbar-search-icon'>
          <Link to="/cart">
            <img src={assets.basket_icon} alt="Cart" />
          </Link>
          <div className={getTotalCartAmount() > 0 ? "dot" : ""}></div>
        </div>
      <Link to="/admin" className="navbar-admin-link">
        Admin
      </Link>
        {isAuthenticated ? (
          <button onClick={logout}>Logout</button>
        ) : (
          <button onClick={() => setShowLogin(true)}>Sign in</button>
        )}
      </div>     
    </div>
  )
}

export default Navbar;