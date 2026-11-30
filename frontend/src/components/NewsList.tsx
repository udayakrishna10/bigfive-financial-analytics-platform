import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function NewsList({ ticker }: { ticker: string }) {
    const [news, setNews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.getFullStats(ticker)
            .then(data => {
                if (data && data.news) {
                    setNews(data.news);
                }
            })
            .catch(err => console.error("Error fetching news:", err))
            .finally(() => setLoading(false));
    }, [ticker]);
    return (
        <div className="bg-cream-50/95 dark:bg-ocean-900/50 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="px-6 py-5 border-b border-cream-200 dark:border-ocean-800/60 flex justify-between items-center bg-cream-100/70 dark:bg-ocean-900/40">
                <h3 className="font-black text-ocean-950 dark:text-cream-50 tracking-tight text-lg flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full bg-coral-500" />
                    News & Analysis
                </h3>
                <span className="text-xs font-bold text-coral-600 dark:text-coral-400 hover:text-ocean-600 cursor-pointer transition-colors">
                    Live Feed
                </span>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar relative min-h-[300px]">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50/60 dark:bg-ocean-900/60 backdrop-blur-sm z-10 transition-all">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-6 h-6 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs font-bold text-ocean-700 dark:text-cream-300 uppercase tracking-widest">Loading Live Headlines...</span>
                        </div>
                    </div>
                ) : news.length > 0 ? (
                    <ul className="flex flex-col divide-y divide-cream-200 dark:divide-ocean-800/60 p-2">
                        {news.map((item, idx) => {
                            const date = new Date(item.providerPublishTime * 1000);
                            const now = new Date();
                            const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
                            const timeStr = diffDays > 0 ? `${diffDays}d ago` : "Today";

                            return (
                                <li key={idx}>
                                    <a href={item.uuid ? `https://finance.yahoo.com/m/${item.uuid}/article` : item.link} target="_blank" rel="noopener noreferrer" className="flex flex-col gap-1.5 p-4 rounded-xl hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 transition-colors group cursor-pointer block">
                                        <h4 className="text-sm font-bold text-ocean-950 dark:text-cream-100 tracking-tight group-hover:text-ocean-600 dark:group-hover:text-coral-400 transition-colors leading-snug">
                                            {item.title}
                                        </h4>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-widest truncate max-w-[120px]">
                                                {item.publisher}
                                            </span>
                                            <span className="text-[10px] text-ocean-600/60 dark:text-cream-400/60 font-medium whitespace-nowrap">
                                                • {timeStr}
                                            </span>
                                        </div>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-medium text-ocean-700/60 dark:text-cream-300/60">No recent news found.</span>
                    </div>
                )}
            </div>
        </div>
    );
}
