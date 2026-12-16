
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { RxHamburgerMenu } from 'react-icons/rx';
import Sidebar from '../components/sideMenu/Sidebar';
import Header from '../components/common/Header';
import '../components/sideMenu/Sidebar.css';
import { useDashboard } from '../pages/dashboard/hook/useDashboard';

const Layout = () => {
  // const { error} = useDashboard();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isTokenExpired = localStorage.getItem('authToken') === null || localStorage.getItem('authToken') === undefined;

  return (
    <>
      {!isTokenExpired && <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />}
      {/* Same gradient as your old layout, pushed right of the 250px sidebar on desktop */}
      <div className="min-h-screen md:ml-[250px] bg-gradient-to-br from-[#1e2f4f] via-[#2a4470] to-[#1e2f4f]">
        {/* Hamburger, mobile only */}
        <div className="flex items-center px-4 py-3 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-2xl text-white"
          >
            <RxHamburgerMenu />
          </button>
        </div>

        <main className="p-6">


          <Header />
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default Layout;
