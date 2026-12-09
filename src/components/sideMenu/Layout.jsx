import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { RxHamburgerMenu } from 'react-icons/rx';
import Sidebar from './Sidebar';
import './Sidebar.css';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="layout-main">
        {/* Hamburger shows only on mobile */}
        <div className="layout-topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <RxHamburgerMenu />
          </button>
        </div>

        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default Layout;