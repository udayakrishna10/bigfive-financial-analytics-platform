import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Quote, Globe } from 'lucide-react';


export const SentimentFeed = ({ ticker = "AAPL" }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Force "ALL" mode for market overview
  const effectiveTicker = 'ALL';

  useEffect(() => {
    setLoading(true);
    setError("");
    api.getSentiment(effectiveTicker)
      .then(res => {
        setData(res);
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [effectiveTicker, ticker]);

  return (
    <div className="flex flex-col h-full gap-2 min-h-0">
      {/* Header with Blue, Cream & Coral Gradient Background */}
      <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-coral-50/40 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-3 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-sm flex-shrink-0">
        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-coral-500/10 rounded-lg border border-coral-500/25">
              <Globe className="text-coral-500 dark:text-coral-400" size={14} />
            </div>
            <h2 className="text-sm font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-200 dark:to-coral-400 bg-clip-text text-transparent">Market Pulse</h2>
          </div>
          <span className="text-[9px] text-ocean-700 dark:text-cream-300 font-mono font-bold border border-cream-300 dark:border-ocean-700 px-2 py-0.5 rounded-lg bg-cream-100 dark:bg-ocean-800">
            50 req/day
          </span>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2].map(i => <div key={i} className="h-20 bg-cream-200/60 dark:bg-ocean-900/40 rounded-xl border border-cream-300 dark:border-ocean-800" />)}
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-1.5 pr-1 overflow-hidden">
          {/* AI Consensus Card - Ocean Blue & Coral Touch */}
          <div className="bg-gradient-to-br from-ocean-50 via-cream-50 to-coral-50/60 dark:from-ocean-900/80 dark:via-ocean-900/60 dark:to-coral-950/30 border border-ocean-200/80 dark:border-ocean-700/60 p-2.5 rounded-2xl backdrop-blur-md relative overflow-hidden group shadow-sm flex-shrink-0 mb-2">
            <div className="relative flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-ocean-700 dark:text-coral-400 mb-0.5">
                <div className="p-1 bg-coral-500/15 text-coral-600 dark:text-coral-400 rounded-md border border-coral-500/20">
                  <Quote size={10} />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-wider">AI Consensus</h3>
              </div>
              <p className="text-ocean-900 dark:text-cream-100 italic text-[10px] leading-snug font-medium whitespace-pre-line line-clamp-3 hover:line-clamp-none transition-all">
                "{error ? <span className="text-coral-500">{error}</span> : data?.sentiment_summary}"
              </p>
            </div>
          </div>

          {/* Article List */}
          <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col gap-1.5">
            {data?.articles?.filter((article: any, index: number, self: any[]) =>
              index === self.findIndex((a: any) => a.title === article.title)
            ).slice(0, 6).map((article: any, i: number) => {
              const dateStr = article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
              const timeStr = article.publishedAt ? new Date(article.publishedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';

              return (
                <a key={i} href={article.url} target="_blank" rel="noreferrer"
                  className="group flex justify-between items-start gap-2 p-2.5 bg-cream-50/95 dark:bg-ocean-900/50 border border-cream-300/90 dark:border-ocean-800/70 rounded-xl hover:bg-cream-100 dark:hover:bg-ocean-800/60 hover:border-coral-400 dark:hover:border-coral-400/50 transition-all hover:shadow-sm hover:shadow-coral-500/10 hover:-translate-y-0.5 animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-backwards"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <h4 className="text-ocean-950 dark:text-cream-100 text-xs font-bold leading-snug group-hover:text-ocean-600 dark:group-hover:text-coral-400 transition-colors flex-1 line-clamp-2">
                    {article.title}
                  </h4>

                  <div className="flex flex-col items-end shrink-0 gap-0.5 ml-2">
                    <span className="text-[9px] font-bold text-ocean-600/70 dark:text-cream-400/60 uppercase tracking-wider">{dateStr} {timeStr}</span>
                    <span className="text-[10px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-wider">{article.source}</span>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      )}
    </div>
  );
};