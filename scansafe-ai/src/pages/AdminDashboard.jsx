import React, { useState, useEffect } from 'react';
import { Users, Activity, Target, ShieldCheck, Mail, Calendar, Loader, ShieldAlert, FileText, ArrowLeft } from 'lucide-react';
import API_BASE from '../api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [scans, setScans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'scans'
  
  // For User Details View
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [isUserLoading, setIsUserLoading] = useState(false);

  const fetchAdminData = async () => {
    const token = localStorage.getItem('token');
    try {
      // Fetch global stats
      const statsRes = await fetch(`${API_BASE}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Fetch user directory
      const usersRes = await fetch(`${API_BASE}/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users);
      }

      // Fetch all scans
      const scansRes = await fetch(`${API_BASE}/admin/scans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (scansRes.ok) {
        const scansData = await scansRes.json();
        setScans(scansData);
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUserClick = async (userId) => {
    setSelectedUser(userId);
    setIsUserLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/admin/user/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserDetails(data);
      }
    } catch (error) {
      console.error("Failed to load user details", error);
    } finally {
      setIsUserLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, colorClass }) => (
    <div className={`glass-card p-6 border-l-4 ${colorClass}`} style={{ borderLeftColor: 'currentColor' }}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-slate-400 font-medium">{title}</h3>
        <div className="p-2 bg-slate-800 rounded-lg">
          <Icon className="w-5 h-5 text-current" />
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-2">{value !== null ? value : <Loader className="w-5 h-5 animate-spin"/>}</div>
      <p className="text-sm text-slate-500">{trend}</p>
    </div>
  );

  const renderScansTable = (scanList) => (
    <div className="glass-card overflow-hidden mt-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/50 border-b border-slate-700/50">
              <th className="p-4 text-sm font-medium text-slate-400">URL</th>
              <th className="p-4 text-sm font-medium text-slate-400">Score</th>
              <th className="p-4 text-sm font-medium text-slate-400">Result</th>
              <th className="p-4 text-sm font-medium text-slate-400">Source</th>
              <th className="p-4 text-sm font-medium text-slate-400">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {scanList.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-400">
                  No scan records found.
                </td>
              </tr>
            ) : (
              scanList.map((scan) => (
                <tr key={scan.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4">
                    <span className="text-white font-medium block truncate max-w-xs">{scan.url}</span>
                  </td>
                  <td className="p-4 text-slate-300">
                    {scan.score}/100
                  </td>
                  <td className="p-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border uppercase tracking-wider ${
                      scan.result === 'safe' ? 'text-safe bg-safe/10 border-safe/20' : 'text-danger bg-danger/10 border-danger/20'
                    }`}>
                      {scan.result}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400 capitalize">{scan.source}</td>
                  <td className="p-4 text-slate-400 text-sm">{scan.timestamp}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (selectedUser) {
    return (
      <div className="animate-in fade-in duration-500">
        <button 
          onClick={() => { setSelectedUser(null); setUserDetails(null); }}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Dashboard</span>
        </button>

        {isUserLoading || !userDetails ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="w-8 h-8 animate-spin text-neon" />
          </div>
        ) : (
          <div>
            <div className="glass-card p-8 mb-8 border-l-4 border-neon">
              <h2 className="text-3xl font-bold text-white mb-2">{userDetails.user.name}</h2>
              <div className="flex flex-wrap gap-6 text-sm text-slate-400 mt-4">
                <div className="flex items-center gap-2"><Mail className="w-4 h-4"/> {userDetails.user.email}</div>
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4"/> Joined: {new Date(userDetails.user.created_at).toLocaleDateString()}</div>
                <div className="flex items-center gap-2"><Activity className="w-4 h-4"/> Total Scans: {userDetails.user.total_scans}</div>
              </div>
            </div>

            <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-wide">User Scan History</h3>
            {renderScansTable(userDetails.scans)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-neon" />
            Admin Commander
          </h2>
          <p className="text-slate-400">Global system overview and user administration.</p>
        </div>
        <div className="px-4 py-2 bg-neon/10 border border-neon/30 text-neon rounded-full text-sm font-bold tracking-widest uppercase inline-block text-center">
          Root Access
        </div>
      </div>

      {/* Global Metrics Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Registered Users" 
          value={stats?.total_users} 
          icon={Users} 
          trend="Active global network"
          colorClass="text-neon"
        />
        <StatCard 
          title="Total API Scans" 
          value={stats?.total_scans} 
          icon={Activity} 
          trend="Lifetime intelligence requests"
          colorClass="text-purple-500"
        />
        <StatCard 
          title="Blocked Scams" 
          value={stats?.scam_count} 
          icon={Target} 
          trend="Malicious links flagged"
          colorClass="text-danger"
        />
        <StatCard 
          title="Verified Safe Links" 
          value={stats?.safe_count} 
          icon={ShieldCheck} 
          trend="Clean traffic processed"
          colorClass="text-safe"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-800 mb-6">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 px-2 font-medium text-sm tracking-wide uppercase transition-colors relative ${
            activeTab === 'users' ? 'text-neon' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2"><Users className="w-4 h-4"/> Users Table</div>
          {activeTab === 'users' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-neon shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>}
        </button>
        <button
          onClick={() => setActiveTab('scans')}
          className={`pb-4 px-2 font-medium text-sm tracking-wide uppercase transition-colors relative ${
            activeTab === 'scans' ? 'text-neon' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2"><FileText className="w-4 h-4"/> Global Scans</div>
          {activeTab === 'scans' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-neon shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>}
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader className="w-8 h-8 animate-spin text-neon" />
        </div>
      ) : activeTab === 'users' ? (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-700/50">
                  <th className="p-4 text-sm font-medium text-slate-400">ID</th>
                  <th className="p-4 text-sm font-medium text-slate-400">Account User</th>
                  <th className="p-4 text-sm font-medium text-slate-400">Email Address</th>
                  <th className="p-4 text-sm font-medium text-slate-400 text-center">Total Scans</th>
                  <th className="p-4 text-sm font-medium text-slate-400 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-400">No users found in database.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-800/30 transition-colors group cursor-pointer" onClick={() => handleUserClick(user.id)}>
                      <td className="p-4 text-slate-500 font-mono">#{user.id}</td>
                      <td className="p-4">
                        <span className="text-white font-medium block">{user.name}</span>
                      </td>
                      <td className="p-4 text-slate-300">{user.email}</td>
                      <td className="p-4 text-center">
                        <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-bold">
                          {user.total_scans}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button className="text-neon text-sm hover:text-white transition-colors">View Details</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        renderScansTable(scans)
      )}
    </div>
  );
};

export default AdminDashboard;
