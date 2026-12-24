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
        <div className="relative overflow-hidden bg-cream-50 dark:bg-ocean-900 p-6 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-lg shadow-ocean-900/5">
          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-2.5 rounded-xl border ${status?.status === 'ok' ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300 border-ocean-500/20' : 'bg-coral-500/10 text-coral-500 border-coral-500/20'}`}>
                <ShieldCheck size={28} />
              </div>
              <div>
                <h2 className="text-xl font-black text-ocean-800 dark:text-cream-50">System Integrity</h2>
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