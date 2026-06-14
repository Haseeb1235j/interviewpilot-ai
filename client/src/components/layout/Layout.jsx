import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex h-screen w-screen bg-surface-900 text-white overflow-hidden">
      {/* Navigation Sidebar Panel */}
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      {/* Main Screen Panel Viewport */}
      <div className="flex-grow flex flex-col min-w-0 h-full overflow-hidden">
        <Navbar onToggleSidebar={toggleSidebar} />
        
        {/* Scrollable Page Outlet */}
        <main className="flex-grow overflow-y-auto p-4 md:p-6 lg:p-8 bg-surface-950/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
