import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, AlertTriangle, ArrowLeft, Globe, Clock, Activity, Target } from 'lucide-react';

const ScanDetailsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const scanData = location.state?.scan;

  // Fallback if accessed directly without state
  if (!scanData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <AlertTriangle className="w-16 h-16 text-warning mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Details Unavailable</h2>
        <p className="text-slate-400 mb-6">We couldn't find the scan data for this analysis.</p>
        <button onClick={() => navigate('/history')} className="btn-primary px-6 py-2">
          Back to History
        </button>
      </div>
    );
  }

  const getStatusIcon = (status) => {
    if (status === 'safe') return <ShieldCheck className="w-12 h-12 text-safe" />;
    if (status === 'scam') return <ShieldAlert className="w-12 h-12 text-danger" />;
    return <AlertTriangle className="w-12 h-12 text-warning" />;
  };

  const getReasoning = (status, score) => {
    if (status === 'safe') {
      return "This URL exhibits standard safe characteristics. It operates over a secure connection with no immediately detectable suspicious keywords or IP obfuscation mechanisms.";
    } else if (status === 'scam') {
      return "This URL exhibits highly dangerous characteristics that perfectly match modern phishing heuristics. Users are strongly advised not to interact with this domain.";
    } else {
      return "This URL exhibits questionable traits such as a lack of secure protocols, raw IP targeting, or keyword spoofing. Caution is advised.";
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/history')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to History</span>
        </button>
        <span className="text-sm font-mono text-slate-500">Scan ID: {scanData.id}</span>
      </div>

      <div className="text-center md:text-left">
        <h2 className="text-3xl font-bold text-white mb-2">Threat Analysis Record</h2>
        <p className="text-slate-400">Detailed breakdown of the AI security scan.</p>
      </div>

      {/* Main Analysis Card */}
      <div className="glass-card p-1">
        <div className="bg-slate-900 rounded-xl p-8 flex flex-col md:flex-row gap-8 items-center">
          <div className={`p-6 rounded-full bg-slate-800 border-4 ${
            scanData.result === 'safe' ? 'border-safe/30 text-safe' : 
            scanData.result === 'scam' ? 'border-danger/30 text-danger' : 
            'border-warning/30 text-warning'
          }`}>
            {getStatusIcon(scanData.result)}
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-2xl font-bold text-white uppercase tracking-wider mb-2">
              Status: <span className={
                scanData.result === 'safe' ? 'text-safe' : 
                scanData.result === 'scam' ? 'text-danger' : 'text-warning'
              }>{scanData.result}</span>
            </h3>
            <div className="flex items-center justify-center md:justify-start gap-2 text-slate-400 mb-4 bg-slate-800/50 p-3 rounded-lg overflow-hidden break-all">
              <Globe className="w-5 h-5 flex-shrink-0 text-neon" />
              <span className="font-mono text-sm">{scanData.url}</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {getReasoning(scanData.result, scanData.risk_score)}
            </p>

            {scanData.reasons && scanData.reasons.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-neon" />
                  AI Reasoning Flags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {scanData.reasons.map((r, i) => (
                    <span key={i} className={`text-xs px-3 py-1.5 rounded-full border bg-opacity-10 font-medium ${
                      scanData.result === 'scam' ? 'bg-danger text-danger border-danger/20' : 'bg-warning text-warning border-warning/20'
                    }`}>
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <h3 className="text-xl font-semibold text-white pt-4 flex items-center gap-2">
        <Activity className="w-5 h-5 text-neon" />
        Captured Telemetry
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-slate-400 font-medium">Trust Score</h4>
            <Target className="w-5 h-5 text-slate-500" />
          </div>
          <div className="text-3xl font-bold text-white">{scanData.risk_score || 0}<span className="text-lg text-slate-500">/100</span></div>
          <p className="text-xs text-slate-500 mt-2">AI confidence that this link is safe. Higher is better.</p>
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-slate-400 font-medium">Time of Scan</h4>
            <Clock className="w-5 h-5 text-slate-500" />
          </div>
          <div className="text-xl font-bold text-white">{scanData.timestamp}</div>
          <p className="text-xs text-slate-500 mt-2">The exact moment this intelligence was gathered.</p>
        </div>

        <div className="glass-card p-6">
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-slate-400 font-medium">Source Platform</h4>
            <Globe className="w-5 h-5 text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-white capitalize">{scanData.platform}</div>
          <p className="text-xs text-slate-500 mt-2">The reported external origin of the scanned link.</p>
        </div>
      </div>
    </div>
  );
};

export default ScanDetailsPage;
