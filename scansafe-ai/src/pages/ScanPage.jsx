import React, { useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import API_BASE from '../api';

const ScanPage = () => {
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('whatsapp');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    setIsScanning(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify({ url, platform, name, email })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Backend now returns "score", "result", and "reasons"
        setResult({ 
          score: data.score, 
          status: data.result,
          reasons: data.reasons || []
        });
      } else {
        alert(data.message || 'Error occurred while scanning.');
      }
    } catch (error) {
      console.error("Scan error:", error);
      alert('Failed to connect to the classification server.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Analyze a Link</h2>
        <p className="text-slate-400">Our advanced AI will analyze the link for phishing, malware, and common scams.</p>
      </div>

      <div className="glass-card p-1">
        <div className="bg-slate-900 rounded-xl p-6 md:p-8">
          <form onSubmit={handleScan} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Your Name (Optional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon focus:border-transparent transition-all"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Your Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon focus:border-transparent transition-all"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Paste URL here</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="block w-full pl-11 pr-4 py-4 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-neon focus:border-transparent transition-all"
                  placeholder="https://example.com/login"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Where did you find this link?</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {['whatsapp', 'instagram', 'telegram', 'sms'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`py-3 px-4 rounded-xl border capitalize transition-all ${
                      platform === p 
                        ? 'bg-slate-800 border-neon text-neon shadow-[0_0_15px_rgba(56,189,248,0.2)]' 
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isScanning || !url}
              className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isScanning ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Scanning with AI...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-6 h-6" />
                  <span>Start Scan</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {result && (
        <div className="mt-8 glass-card p-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="relative w-48 h-48 flex items-center justify-center shrunk-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="transparent" stroke="#1e293b" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="transparent"
                  stroke={result.status === 'safe' ? '#22c55e' : result.status === 'suspicious' ? '#eab308' : '#ef4444'}
                  strokeWidth="8"
                  strokeDasharray={`${result.score * 2.827} 282.7`}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-white">{result.score}/100</span>
                <span className="text-xs text-slate-400 uppercase tracking-wider mt-1">Trust Score</span>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              {result.status === 'safe' && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-safe/10 border border-safe/20 text-safe mb-4">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Safe link</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">No threats detected</h3>
                  <p className="text-slate-400">This link appears to be safe. We did not find any known malicious signatures or suspicious patterns.</p>
                </>
              )}
              {result.status === 'suspicious' && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warning/10 border border-warning/20 text-warning mb-4">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Suspicious</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Proceed with caution</h3>
                  <p className="text-slate-400">This link shows signs of being relatively new or uses suspicious redirects. Do not enter any personal information.</p>
                </>
              )}
              {result.status === 'scam' && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-danger/10 border border-danger/20 text-danger mb-4">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="text-sm font-medium uppercase tracking-wider">Scam Detected</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Malicious URL</h3>
                  <p className="text-slate-400">Warning! This link has been identified as a phishing attempt or malware distributor. Close the tab immediately.</p>
                </>
              )}
            </div>
          </div>

          {/* AI Reasoning Section */}
          <div className="mt-8 pt-8 border-t border-slate-800">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-neon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              AI Reasoning
            </h4>
            {result.reasons && result.reasons.length > 0 ? (
              <div className="space-y-3">
                {result.reasons.map((reason, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 p-3 rounded-lg border ${
                      result.status === 'scam'
                        ? 'bg-danger/5 border-danger/20'
                        : 'bg-warning/5 border-warning/20'
                    }`}
                  >
                    <span className="text-lg mt-0.5">
                      {result.status === 'scam' ? '🚨' : '⚠️'}
                    </span>
                    <span className={`text-sm ${
                      result.status === 'scam' ? 'text-red-400' : 'text-yellow-400'
                    }`}>
                      {reason}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-safe/5 border border-safe/20">
                <span className="text-lg">✅</span>
                <span className="text-sm text-green-400">No suspicious patterns detected. This URL appears clean.</span>
              </div>
            )}
          </div>
          
          {result.features && (
            <div className="mt-8 pt-8 border-t border-slate-800">
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">AI Threat Analysis Details</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">URL Length</div>
                  <div className="text-lg text-white font-medium">{result.features.url_length} chars</div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">HTTPS Encryption</div>
                  <div className={`text-lg font-medium ${result.features.has_https ? 'text-safe' : 'text-danger'}`}>
                    {result.features.has_https ? 'Secure (Yes)' : 'Unencrypted (No)'}
                  </div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">Presence of '@'</div>
                  <div className={`text-lg font-medium ${result.features.has_at ? 'text-danger' : 'text-slate-300'}`}>
                    {result.features.has_at ? 'Yes (Warning)' : 'None'}
                  </div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">Subdomain Dots</div>
                  <div className="text-lg text-white font-medium">{result.features.dots} found</div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">Hyphen Count</div>
                  <div className="text-lg text-white font-medium">{result.features.hyphens} found</div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                  <div className="text-xs text-slate-500 mb-1">Digits in URL</div>
                  <div className="text-lg text-white font-medium">{result.features.digits} digits</div>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 flex flex-col justify-between col-span-2 md:col-span-2">
                  <div className="text-xs text-slate-500 mb-1">Phishing Keywords</div>
                  <div className={`text-lg font-medium ${result.features.suspicious_keywords ? 'text-danger' : 'text-safe'}`}>
                    {result.features.suspicious_keywords ? 'Suspicious Triggers Found' : 'Clean'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScanPage;
