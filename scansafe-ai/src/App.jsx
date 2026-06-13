import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Activity, Shield, History, BarChart3, Settings, AlertTriangle, Menu, X } from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import ScanPage from './pages/ScanPage';
import HistoryPage from './pages/HistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import EthicsPage from './pages/EthicsPage';
import LoginPage from './pages/LoginPage';
import ScanDetailsPage from './pages/ScanDetailsPage';
import AdminDashboard from './pages/AdminDashboard';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Activity },
    { name: 'Scan Link', path: '/scan', icon: Shield },
    { name: 'History', path: '/history', icon: History },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Ethics', path: '/ethics', icon: AlertTriangle },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      <button 
        className="md:hidden fixed top-4 right-4 z-50 p-2 glass-card"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="text-neon" /> : <Menu className="text-neon" />}
      </button>

      <div className={`fixed inset-y-0 left-0 w-64 glass-card border-none rounded-none border-r border-slate-700/50 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-40`}>
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-10">
            <Shield className="w-8 h-8 text-neon" />
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon to-primary tracking-wide">
              ScanSafe AI
            </h1>
          </div>
          
          <nav className="space-y-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
  };

  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
  const userRole = user ? user.role : 'customer';

  return (
    <Router>
      <div className="flex min-h-screen">
        {isAuthenticated && <Sidebar />}
        <main className={`flex-1 transition-all duration-300 w-full ${isAuthenticated ? 'md:ml-64 p-6 md:p-10 max-w-7xl mx-auto' : ''}`}>
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <LoginPage setAuthStatus={setIsAuthenticated} /> : <Navigate to="/" />} />
            <Route path="/" element={<ProtectedRoute>{userRole === 'admin' ? <AdminDashboard /> : <Dashboard />}</ProtectedRoute>} />
            <Route path="/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/details/:id" element={<ProtectedRoute><ScanDetailsPage /></ProtectedRoute>} />
            <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
            <Route path="/ethics" element={<ProtectedRoute><EthicsPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
