import React from 'react';
import { Heart, ShieldCheck, Eye, Users, Fingerprint, BookOpen } from 'lucide-react';

const EthicsCard = ({ title, description, icon: Icon, delay }) => (
  <div 
    className="glass-card p-8 flex flex-col items-center text-center hover:scale-105 transition-transform duration-300 animate-in fade-in slide-in-from-bottom-4" 
    style={{ animationFillMode: 'both', animationDelay: `${delay}ms` }}
  >
    <div className="p-4 bg-slate-800/50 rounded-2xl mb-6 shadow-neon">
      <Icon className="w-8 h-8 text-neon" />
    </div>
    <h3 className="text-xl font-bold text-white mb-4">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </div>
);

const EthicsPage = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-16 animate-in fade-in duration-500">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-6">
          <Heart className="w-4 h-4" />
          <span className="text-sm font-medium uppercase tracking-wider">Our Commitment</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-6">
          Ethics & Inclusivity
        </h2>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          At ScanSafe AI, we believe security should protect everyone. Our platform is built on core principles of transparency, fairness, and absolute privacy.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <EthicsCard 
          delay={100}
          title="Privacy First" 
          description="We do not store your personal data, IP addresses, or the raw contents of your messages. Only the URLs are analyzed ephemerally." 
          icon={Fingerprint} 
        />
        <EthicsCard 
          delay={200}
          title="Responsible AI" 
          description="Our models are continuously audited for bias. We strive to minimize false positives that might unfairly block legitimate content." 
          icon={Eye} 
        />
        <EthicsCard 
          delay={300}
          title="Inclusivity" 
          description="Security is a universal right. Our interface is designed to be accessible to everyone, regardless of technical expertise or disabilities." 
          icon={Users} 
        />
        <EthicsCard 
          delay={400}
          title="Transparency" 
          description="We explain our decisions. When we flag a link, we provide clear, understandable reasons why it was marked as suspicious." 
          icon={BookOpen} 
        />
        <EthicsCard 
          delay={500}
          title="Ethical Usage" 
          description="Our tools are strictly for defensive purposes. We actively monitor and prevent the misuse of our platform for malicious actions." 
          icon={ShieldCheck} 
        />
      </div>

      <div className="mt-16 glass-card p-10 text-center animate-in fade-in duration-1000 delay-500">
        <h3 className="text-2xl font-bold text-white mb-4">Read our Full Policy</h3>
        <p className="text-slate-400 mb-8 max-w-xl mx-auto">
          Dive deeper into our data handling practices, terms of service, and how we keep your digital life secure without compromising your privacy.
        </p>
        <button className="btn-primary">View Documentation</button>
      </div>
    </div>
  );
};

export default EthicsPage;
