import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { getSidebarItems } from './sidebarItems';
import './Sidebar.css';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const items = useMemo(() => getSidebarItems(), []);

  return (
    <>
      {/* Dark overlay, only used on mobile when the sidebar is open */}
      <div
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Presenza</h2>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {items.map(({ id, path, title, icon: Icon }) => (
              <li key={id}>
                <NavLink
                  to={path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon className="sidebar-icon" />
                  <span>{title}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;