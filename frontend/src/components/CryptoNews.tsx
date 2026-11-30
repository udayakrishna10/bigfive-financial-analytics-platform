import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Quote, Bitcoin } from 'lucide-react';

export const CryptoNews = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        setError("");
        api.getCryptoNews()
            .then(res => {
                setData(res);
            })
            .catch(err => {
                setError(err.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="flex flex-col h-full space-y-4">
            {/* Header with Blue, Cream & Coral Gradient Background */}
            <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-coral-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-4 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-lg shadow-ocean-900/5 flex-shrink-0">
                <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
                <div className="relative flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-coral-500/15 rounded-xl border border-coral-500/25">
                            <Bitcoin className="text-coral-500 dark:text-coral-400" size={18} />
                        </div>
                        <h2 className="text-xl font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">Crypto Pulse</h2>
                    </div>
                    <span className="text-[10px] text-ocean-800 dark:text-cream-200 font-mono font-bold border border-cream-300 dark:border-ocean-700 px-2.5 py-0.5 rounded-lg bg-cream-100 dark:bg-ocean-800">
                        BTC + ETH
                    </span>
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-cream-200/60 dark:bg-ocean-900/40 rounded-xl border border-cream-300 dark:border-ocean-800" />)}
                </div>
            ) : (
                <div className="flex-1 overflow-auto space-y-4">
                    {/* AI Consensus Card */}
                    <div className="bg-gradient-to-br from-ocean-50 via-cream-50 to-coral-50/70 dark:from-ocean-900/80 dark:via-ocean-900/60 dark:to-coral-950/30 border border-ocean-200 dark:border-ocean-700/60 p-4 rounded-2xl backdrop-blur-md relative overflow-hidden group shadow-md flex-shrink-0">
                        <div className="relative flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-ocean-700 dark:text-coral-400">
                                <div className="p-1.5 bg-coral-500/15 text-coral-600 dark:text-coral-400 rounded-lg border border-coral-500/20">
                                    <Quote size={16} />
                                </div>
                                <h3 className="text-xs font-black uppercase tracking-wider">AI CONSENSUS</h3>
                            </div>
                            <p className="text-ocean-950 dark:text-cream-100 italic text-sm leading-relaxed font-medium whitespace-pre-line">
                                "{error ? <span className="text-coral-500">{error}</span> : data?.sentiment_summary}"
                            </p>
                        </div>
                    </div>

                    {/* Article List */}
                    <div className="grid gap-3">
                        {data?.articles.map((article: any, i: number) => {
                            const dateStr = article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
                            const timeStr = article.publishedAt ? new Date(article.publishedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '';

                            return (
                                <a key={i} href={article.url} target="_blank" rel="noreferrer"
                                    className="group flex justify-between items-start gap-3 p-3.5 bg-cream-50/95 dark:bg-ocean-900/50 border border-cream-300/90 dark:border-ocean-800/70 rounded-xl hover:bg-cream-100 dark:hover:bg-ocean-800/60 hover:border-coral-400 dark:hover:border-coral-400/50 transition-all hover:shadow-md hover:shadow-coral-500/10 hover:-translate-y-0.5 animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-backwards"
                                    style={{ animationDelay: `${i * 50}ms` }}
                                >
                                    <h4 className="text-ocean-950 dark:text-cream-100 text-sm font-bold leading-snug group-hover:text-ocean-600 dark:group-hover:text-coral-400 transition-colors flex-1">
                                        {article.title}
                                    </h4>

                                    <div className="flex flex-col items-end shrink-0 gap-0.5">
                                        <span className="text-[10px] font-bold text-ocean-600/70 dark:text-cream-400/60 uppercase tracking-wider">{dateStr} {timeStr}</span>
                                        <span className="text-xs font-bold text-coral-600 dark:text-coral-400 uppercase tracking-wider">{article.source}</span>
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
