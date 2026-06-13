import React, { useState, useEffect } from 'react';
import API_BASE from '../api';
import { Filter, Search, Calendar, Shield, ExternalLink, Loader } from 'lucide-react';

const getRiskStyle = (risk) => {
  switch (risk) {
    case 'safe': return 'text-safe bg-safe/10 border-safe/20';
    case 'scam': return 'text-danger bg-danger/10 border-danger/20';
    case 'suspicious': return 'text-warning bg-warning/10 border-warning/20';
    default: return 'text-slate-400 bg-slate-800 border-slate-700';
  }
};

import { useNavigate } from 'react-router-dom';

const HistoryPage = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_BASE}/history`);
        const data = await response.json();
        if (response.ok) {
          setHistoryData(data);
        }
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredData = historyData.filter(item => {
    const matchesFilter = filter === 'all' || item.result === filter;
    const matchesSearch = item.url.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Scan History</h2>
          <p className="text-slate-400">Review your previously analyzed links.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => {
               const nextFilter = filter === 'all' ? 'scam' : filter === 'scam' ? 'suspicious' : filter === 'suspicious' ? 'safe' : 'all';
               setFilter(nextFilter);
            }}
            className="flex items-center gap-2 px-4 py-2 glass-card hover:bg-slate-800 transition-colors"
          >
            <Filter className="w-4 h-4 text-neon" />
            <span className="text-sm capitalize">{filter === 'all' ? 'Filter' : filter}</span>
          </button>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search URLs..." 
              className="pl-9 pr-4 py-2 glass-card bg-transparent text-sm w-48 md:w-64 focus:outline-none focus:ring-1 focus:ring-neon"
            />
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-700/50">
                <th className="p-4 text-sm font-medium text-slate-400">URL</th>
                <th className="p-4 text-sm font-medium text-slate-400">Platform</th>
                <th className="p-4 text-sm font-medium text-slate-400">Risk Level</th>
                <th className="p-4 text-sm font-medium text-slate-400 hidden md:table-cell">Date</th>
                <th className="p-4 text-sm font-medium text-slate-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
                    Loading history...
                  </td>
                </tr>
              ) : historyData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    No scan history found. Try scanning some URLs!
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    No records match your filter or search query.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors">
                          <ExternalLink className="w-4 h-4 text-slate-400" />
                        </div>
                        <span className="text-white font-medium truncate max-w-[150px] md:max-w-xs block">{item.url}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="capitalize text-slate-300 text-sm">{item.platform}</span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border uppercase tracking-wider ${getRiskStyle(item.result)}`}>
                        {item.result}
                      </span>
                    </td>
                    <td className="p-4 hidden md:table-cell text-slate-400 text-sm">
                      {item.timestamp}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => navigate(`/details/${item.id}`, { state: { scan: item } })}
                        className="text-neon hover:text-white transition-colors text-sm font-medium"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-700/50 flex justify-between items-center text-sm text-slate-400">
          <span>Showing {filteredData.length} results</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 glass-card hover:bg-slate-800 disabled:opacity-50">Prev</button>
            <button className="px-3 py-1 glass-card hover:bg-slate-800">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
