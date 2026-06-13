import { useState, useEffect } from 'react';
import { ShieldAlert, Link as LinkIcon, ShieldCheck, Activity, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import API_BASE from '../api';

const StatCard = ({ title, value, icon: Icon, trend }) => (
  <div className="glass-card p-6 flex items-start justify-between hover:-translate-y-1 transition-transform duration-300">
    <div>
      <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-white mb-2">{value}</h3>
      {trend && (
        <span className={`text-sm ${trend.startsWith('+') ? 'text-safe' : 'text-danger'}`}>
          {trend} from last month
        </span>
      )}
    </div>
    <div className="p-3 bg-slate-800/50 rounded-lg shadow-[inset_0_0_20px_rgba(56,189,248,0.1)]">
      <Icon className="w-6 h-6 text-neon" />
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_BASE}/dashboard/stats`);
        const data = await response.json();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000) return num.toLocaleString();
    return num;
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Overview</h2>
          <p className="text-slate-400">Monitor your AI-powered threat detection realtime.</p>
        </div>
        <Link to="/scan" className="btn-primary flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" />
          <span>Scan a Link</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-neon animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Scanned"
              value={formatNumber(stats?.total_scans || 0)}
              icon={Activity}
              trend={stats?.total_scans > 0 ? `+${stats.total_scans}` : '0'}
            />
            <StatCard
              title="Threats Found"
              value={formatNumber(stats?.threats_found || 0)}
              icon={ShieldAlert}
              trend={stats?.threats_found > 0 ? `${stats.threats_found}` : '0'}
            />
            <StatCard
              title="Detection Rate"
              value={`${stats?.detection_rate || 0}%`}
              icon={ShieldCheck}
              trend={stats?.detection_rate > 0 ? `+${stats.detection_rate}%` : '0%'}
            />
            <StatCard
              title="Safe Links"
              value={formatNumber(stats?.safe_links || 0)}
              icon={LinkIcon}
              trend={stats?.safe_links > 0 ? `+${stats.safe_links}` : '0'}
            />
          </div>

          <div className="glass-card p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Threat Detection Trends</h3>
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary"></div><span className="text-slate-400">Scans</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-danger"></div><span className="text-slate-400">Threats</span></div>
              </div>
            </div>
            <div className="h-[400px] w-full">
              {stats?.trends && stats.trends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b'}} />
                    <YAxis stroke="#64748b" tick={{fill: '#64748b'}} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(17, 25, 40, 0.9)', borderColor: '#334155', borderRadius: '0.5rem', backdropFilter: 'blur(8px)' }}
                      itemStyle={{ color: '#e2e8f0' }}
                    />
                    <Line type="monotone" dataKey="scans" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 0 }} activeDot={{ r: 6, shadow: '0 0 10px #0ea5e9' }} />
                    <Line type="monotone" dataKey="threats" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500">
                  <p>No scan data yet. Start scanning links to see trends.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
