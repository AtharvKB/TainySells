import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Shield, User, Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="glass-navbar">
      <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
        <span className="brand-logo__title">TainySells</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Atelier
        </NavLink>
        <NavLink
          to="/collections"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Vault
        </NavLink>
        <NavLink
          to="/cart"
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          Bag
        </NavLink>
        {isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Admin
          </NavLink>
        )}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            {isAdmin && (
              <Link to="/admin" className="glass-icon-btn" title="Admin Vault">
                <Shield size={15} />
                <span>Admin</span>
              </Link>
            )}
            <button onClick={logout} className="glass-icon-btn" title="Sign Out">
              <LogOut size={15} />
              <span>Exit</span>
            </button>
          </>
        ) : (
          <Link to="/login" className="glass-icon-btn">
            <User size={15} />
            <span>Sign In</span>
          </Link>
        )}

        <button
          onClick={() => setIsCartOpen(true)}
          className="glass-icon-btn"
          aria-label="Open Cart"
        >
          <ShoppingBag size={16} />
          <span className="cart-badge">{itemCount}</span>
        </button>

        <button
          className="glass-icon-btn mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: 0,
            right: 0,
            padding: '18px 24px',
            background: 'rgba(10, 10, 10, 0.94)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(192, 192, 192, 0.2)',
            borderRadius: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
            Atelier
          </Link>
          <Link to="/collections" className="nav-link" onClick={() => setMobileOpen(false)}>
            Vault
          </Link>
          <Link to="/cart" className="nav-link" onClick={() => setMobileOpen(false)}>
            Bag ({itemCount})
          </Link>
          {isAdmin && (
            <Link to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
