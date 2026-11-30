import { useState } from 'react';
import { api } from '../services/api';
import { Send, Loader2 } from 'lucide-react';

export const AIChat = () => {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async () => {
    setLoading(true);
    setError("");
    setAns("");
    try {
      const data = await api.askAI(q);
      setAns(data.answer);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Header - Blue, Cream & Coral Touch */}
      <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-4 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-lg shadow-ocean-900/5 flex-shrink-0">
        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
        <div className="relative flex justify-between items-start">
          <div>
            <h2 className="text-xl font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">AI Market Assistant</h2>
            <p className="text-ocean-700/80 dark:text-cream-300/70 text-xs font-medium mt-0.5">Your data-grounded copilot for technicals, macro, and news</p>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-coral-500/10 rounded-lg border border-coral-500/25">
            <div className="w-1.5 h-1.5 bg-coral-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-widest">Real-Time Data</span>
          </div>
        </div>
      </div>

      {/* Response Area */}
      <div className="flex-1 bg-cream-50/95 dark:bg-ocean-900/50 rounded-2xl p-6 overflow-y-auto border border-cream-300 dark:border-ocean-800/70 shadow-sm">
        {error ? <div className="text-coral-600 dark:text-coral-400 font-mono text-sm border border-coral-500/25 bg-coral-500/10 p-4 rounded-xl font-medium">{error}</div> :
          ans ? <div className="text-ocean-950 dark:text-cream-100 leading-relaxed whitespace-pre-wrap text-sm">{ans}</div> :
            <div className="text-ocean-700/60 dark:text-cream-300/60 italic text-sm">Ask me any question about the markets or BigFive stocks...</div>}
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 space-y-2">
        <div className="relative">
          <input
            className="w-full bg-cream-50 dark:bg-ocean-900 border border-cream-300 dark:border-ocean-700 rounded-xl p-4 pr-12 outline-none focus:border-coral-500 dark:focus:border-coral-400 focus:ring-2 focus:ring-coral-500/15 text-ocean-950 dark:text-cream-50 placeholder:text-ocean-600/50 dark:placeholder:text-cream-300/40 text-sm transition-all shadow-sm"
            placeholder="How is Meta RSI trending?"
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask()}
          />
          <button onClick={ask} className="absolute right-3 top-3 p-1.5 rounded-lg bg-gradient-to-r from-ocean-600 to-coral-500 text-cream-50 hover:opacity-90 transition-opacity shadow-sm">
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          </button>
        </div>
        <p className="text-center text-[10px] text-ocean-700/70 dark:text-cream-300/60 font-mono font-bold">
          Usage Limit: 50 requests/day (Global)
        </p>
      </div>
    </div>
  );
};