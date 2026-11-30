import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Quote } from 'lucide-react';

interface NormalizedNewsItem {
    title: string;
    publisher: string;
    link: string;
    timeStr: string;
}

function normalizeArticle(item: any): NormalizedNewsItem | null {
    const content = item?.content || item;
    const title = item?.title || content?.title;
    if (!title) return null;

    const publisher =
        (typeof item?.source === 'string' ? item.source : item?.source?.name) ||
        item?.publisher ||
        content?.provider?.displayName ||
        'Market News';

    const link =
        item?.url ||
        item?.link ||
        content?.canonicalUrl?.url ||
        content?.clickThroughUrl?.url ||
        (item?.uuid ? `https://finance.yahoo.com/m/${item.uuid}/article` : '#');

    let dateObj: Date | null = null;
    if (item?.publishedAt) {
        dateObj = new Date(item.publishedAt);
    } else if (content?.pubDate) {
        dateObj = new Date(content.pubDate);
    } else if (item?.providerPublishTime) {
        dateObj = new Date(item.providerPublishTime * 1000);
    }

    let timeStr = 'Recent';
    if (dateObj && !isNaN(dateObj.getTime())) {
        const now = new Date();
        const diffHours = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 3600));
        const diffDays = Math.floor(diffHours / 24);
        if (diffDays > 0) {
            timeStr = `${diffDays}d ago`;
        } else if (diffHours > 0) {
            timeStr = `${diffHours}h ago`;
        } else {
            timeStr = 'Today';
        }
    }

    return { title, publisher, link, timeStr };
}

export function NewsList({ ticker }: { ticker: string }) {
    const [news, setNews] = useState<NormalizedNewsItem[]>([]);
    const [sentimentSummary, setSentimentSummary] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setSentimentSummary('');

        const isCrypto = ['BTC', 'ETH'].includes(ticker.toUpperCase());

        const primaryPromise = isCrypto
            ? api.getCryptoNews()
            : api.getSentiment(ticker);

        const fullStatsPromise = api.getFullStats(ticker);

        Promise.allSettled([primaryPromise, fullStatsPromise]).then((results) => {
            if (!isMounted) return;

            const combined: NormalizedNewsItem[] = [];
            const seenTitles = new Set<string>();

            const addArticles = (rawList: any[]) => {
                for (const raw of rawList) {
                    const norm = normalizeArticle(raw);
                    if (norm && !seenTitles.has(norm.title)) {
                        seenTitles.add(norm.title);
                        combined.push(norm);
                    }
                }
            };

            // 1. Primary source: /news-sentiment or /crypto-news
            if (results[0].status === 'fulfilled' && results[0].value) {
                const val = results[0].value;
                if (val.sentiment_summary) {
                    setSentimentSummary(val.sentiment_summary);
                }
                if (Array.isArray(val.articles)) {
                    if (isCrypto) {
                        const kw = ticker.toUpperCase() === 'BTC' ? ['bitcoin', 'btc'] : ['ethereum', 'eth'];
                        const matching = val.articles.filter((a: any) =>
                            kw.some(k => `${a.title || ''} ${a.description || ''}`.toLowerCase().includes(k))
                        );
                        addArticles(matching.length > 0 ? matching : val.articles);
                    } else {
                        addArticles(val.articles);
                    }
                }
            }

            // 2. Secondary source: /api/v1/ticker/{ticker}/full-stats
            if (results[1].status === 'fulfilled' && results[1].value?.news) {
                addArticles(results[1].value.news);
            }

            setNews(combined);
            setLoading(false);
        });

        return () => {
            isMounted = false;
        };
    }, [ticker]);

    return (
        <div className="bg-cream-50/95 dark:bg-ocean-900/50 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="px-6 py-4 border-b border-cream-200 dark:border-ocean-800/60 flex justify-between items-center bg-cream-100/70 dark:bg-ocean-900/40 shrink-0">
                <h3 className="font-black text-ocean-950 dark:text-cream-50 tracking-tight text-lg flex items-center gap-2">
                    News & Analysis
                </h3>
                <span className="text-xs font-bold text-coral-600 dark:text-coral-400">
                    {ticker} Live Feed
                </span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar relative min-h-[260px] p-3 space-y-3">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50/60 dark:bg-ocean-900/60 backdrop-blur-sm z-10 transition-all">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-6 h-6 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs font-bold text-ocean-700 dark:text-cream-300 uppercase tracking-widest">Loading Live Headlines...</span>
                        </div>
                    </div>
                ) : (
                    <>
                        {sentimentSummary && (
                            <div className="bg-gradient-to-br from-ocean-50 via-cream-50 to-coral-50/60 dark:from-ocean-900/80 dark:via-ocean-900/60 dark:to-coral-950/30 border border-ocean-200/80 dark:border-ocean-700/60 p-3 rounded-xl shadow-sm">
                                <div className="flex items-center gap-1.5 text-ocean-700 dark:text-coral-400 mb-1">
                                    <div className="p-1 bg-coral-500/15 text-coral-600 dark:text-coral-400 rounded-md border border-coral-500/20">
                                        <Quote size={10} />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-wider">AI Consensus • {ticker}</span>
                                </div>
                                <p className="text-ocean-900 dark:text-cream-100 italic text-xs leading-relaxed font-medium">
                                    "{sentimentSummary}"
                                </p>
                            </div>
                        )}

                        {news.length > 0 ? (
                            <ul className="flex flex-col divide-y divide-cream-200 dark:divide-ocean-800/60">
                                {news.map((item, idx) => (
                                    <li key={idx}>
                                        <a
                                            href={item.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex flex-col gap-1.5 p-3 rounded-xl hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 transition-colors group cursor-pointer block"
                                        >
                                            <h4 className="text-sm font-bold text-ocean-950 dark:text-cream-100 tracking-tight group-hover:text-ocean-600 dark:group-hover:text-coral-400 transition-colors leading-snug">
                                                {item.title}
                                            </h4>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-widest truncate max-w-[160px]">
                                                    {item.publisher}
                                                </span>
                                                <span className="text-[10px] text-ocean-600/60 dark:text-cream-400/60 font-medium whitespace-nowrap">
                                                    • {item.timeStr}
                                                </span>
                                            </div>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex items-center justify-center h-40">
                                <span className="text-sm font-medium text-ocean-700/60 dark:text-cream-300/60">No recent news found for {ticker}.</span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
