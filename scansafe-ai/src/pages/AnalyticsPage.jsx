import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertCircle, ShieldAlert, Loader2 } from 'lucide-react';
import API_BASE from '../api';

const COLORS = ['#0ea5e9', '#38bdf8', '#818cf8', '#6366f1', '#a78bfa', '#22d3ee'];

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(`${API_BASE}/analytics/stats`);
        const json = await response.json();
        setData(json);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="animate-in fade-in duration-500 flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-neon animate-spin" />
      </div>
    );
  }

  const pieData = data?.platform_data || [];
  const barData = data?.weekly_data || [];
  const mostVulnerable = data?.most_vulnerable || 'N/A';
  const blockedThreats = data?.blocked_threats_7d || 0;
  const aiConfidence = data?.ai_confidence || 99.9;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Platform Analytics</h2>
        <p className="text-slate-400">Deep dive into threat distribution and platform vulnerabilities.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-danger/10 rounded-lg">
                <AlertCircle className="w-5 h-5 text-danger" />
              </div>
              <h3 className="text-lg font-medium text-white">Most Vulnerable</h3>
            </div>
            <p className="text-slate-400 text-sm mb-4">Highest number of scams detected.</p>
          </div>
          <div>
            <span className="text-4xl font-bold text-white block mb-1">{mostVulnerable}</span>
            <span className="text-danger flex items-center gap-1 text-sm"><TrendingUp className="w-4 h-4"/> Top threat source</span>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <ShieldAlert className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-medium text-white">Blocked Threats</h3>
            </div>
            <p className="text-slate-400 text-sm mb-4">Total malicious links neutralized.</p>
          </div>
          <div>
            <span className="text-4xl font-bold text-white block mb-1">{blockedThreats.toLocaleString()}</span>
            <span className="text-safe flex items-center gap-1 text-sm">Last 7 days</span>
          </div>
        </div>
        
        <div className="glass-card p-6 lg:col-span-1 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
             <AlertCircle className="w-32 h-32 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2 relative z-10 text-center">AI Confidence</h3>
          <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-neon to-primary relative z-10">
            {aiConfidence}%
          </span>
          <p className="text-slate-400 text-sm mt-2 text-center relative z-10">Avg. safe link score</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-6">Threats by Platform</h3>
          <div className="h-[300px] w-full">
            {pieData.length > 0 && pieData[0].name !== 'No Data' ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(17, 25, 40, 0.9)', borderColor: '#334155', borderRadius: '0.5rem', backdropFilter: 'blur(8px)' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                <p>No threat data yet.</p>
              </div>
            )}
          </div>
          <div className="flex justify-center gap-6 mt-4 flex-wrap">
            {pieData.filter(e => e.name !== 'No Data').map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-sm text-slate-300">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-6">Weekly Scam Detections</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 20, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b'}} />
                <YAxis stroke="#64748b" tick={{fill: '#64748b'}} />
                <Tooltip 
                  cursor={{ fill: 'rgba(30, 41, 59, 0.5)' }}
                  contentStyle={{ backgroundColor: 'rgba(17, 25, 40, 0.9)', borderColor: '#334155', borderRadius: '0.5rem', backdropFilter: 'blur(8px)' }}
                />
                <Bar dataKey="scams" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
