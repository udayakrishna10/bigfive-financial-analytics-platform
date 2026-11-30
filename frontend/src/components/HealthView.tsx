import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ShieldCheck, Server, Globe } from 'lucide-react';

export const HealthView = () => {
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    // Calling 'api' instead of 'apiService'
    api.checkHealth()
      .then(setStatus)
      .catch(() => setStatus({ status: "offline" }));
  }, []);

  return (
    <div className="flex flex-col h-full justify-center">
      <div className="max-w-2xl mx-auto w-full">
        <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-6 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-lg shadow-ocean-900/5">
          <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2.5 rounded-xl border ${status?.status === 'ok' ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300 border-ocean-500/20' : 'bg-coral-500/10 text-coral-500 border-coral-500/20'}`}>
                <ShieldCheck size={28} />
              </div>
              <div>
                <h2 className="text-xl font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">System Integrity</h2>
                <p className="text-ocean-700/80 dark:text-cream-300/70 text-xs font-medium">Cloud Run (Serverless) Status</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 bg-cream-50/95 dark:bg-ocean-900/60 rounded-xl border border-cream-300 dark:border-ocean-700/60">
                <div className="flex items-center gap-2 text-ocean-700 dark:text-cream-300 mb-2">
                  <Server size={14} className="text-coral-500" /> <span className="text-[10px] uppercase font-black tracking-wider">Backend</span>
                </div>
                <p className="text-ocean-950 dark:text-cream-50 font-mono text-sm font-bold">{status?.service || 'bigfive-backend'}</p>
              </div>
              <div className="p-4 bg-cream-50/95 dark:bg-ocean-900/60 rounded-xl border border-cream-300 dark:border-ocean-700/60">
                <div className="flex items-center gap-2 text-ocean-700 dark:text-cream-300 mb-2">
                  <Globe size={14} className="text-ocean-500" /> <span className="text-[10px] uppercase font-black tracking-wider">External IP</span>
                </div>
                <p className="text-ocean-950 dark:text-cream-50 font-mono text-sm font-bold">Managed URL</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};