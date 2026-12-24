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

export function NewsList({ ticker, compact = false }: { ticker: string; compact?: boolean }) {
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

    const displayedNews = compact ? news.slice(0, 4) : news;

    return (
        <div className="bg-cream-50 dark:bg-ocean-900 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden flex flex-col h-full">
            <div className={`${compact ? 'px-4 py-2' : 'px-5 py-3'} border-b border-cream-200 dark:border-ocean-800/60 flex justify-between items-center bg-cream-100/70 dark:bg-ocean-900/40 shrink-0`}>
                <h3 className={`font-black text-ocean-950 dark:text-cream-50 tracking-tight ${compact ? 'text-sm' : 'text-base'} flex items-center gap-2`}>
                    News & Analysis
                </h3>
                <span className="text-[11px] font-bold text-coral-600 dark:text-coral-400">
                    {ticker} Live Feed
                </span>
            </div>

            <div className={`flex-1 min-h-0 ${compact ? 'overflow-hidden p-2 space-y-1.5 flex flex-col' : 'overflow-y-auto custom-scrollbar p-3 space-y-2.5'} relative`}>
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50/60 dark:bg-ocean-900/60 backdrop-blur-sm z-10 transition-all">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-5 h-5 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-[10px] font-bold text-ocean-700 dark:text-cream-300 uppercase tracking-widest">Loading Live Headlines...</span>
                        </div>
                    </div>
                ) : (
                    <>
                        {sentimentSummary && (
                            <div className={`bg-ocean-50 dark:bg-ocean-950/60 border border-ocean-200/80 dark:border-ocean-700/60 ${compact ? 'p-2' : 'p-3'} rounded-xl shrink-0`}>
                                <div className="flex items-center gap-1.5 text-ocean-700 dark:text-coral-400 mb-0.5">
                                    <div className="p-0.5 bg-coral-500/15 text-coral-600 dark:text-coral-400 rounded border border-coral-500/20">
                                        <Quote size={9} />
                                    </div>
                                    <span className="text-[9px] font-black uppercase tracking-wider">AI Consensus • {ticker}</span>
                                </div>
                                <p className={`text-ocean-900 dark:text-cream-100 italic ${compact ? 'text-[11px] leading-snug line-clamp-2' : 'text-xs leading-relaxed'} font-medium`}>
                                    "{sentimentSummary}"
                                </p>
                            </div>
                        )}

                        {displayedNews.length > 0 ? (
                            <ul className={`flex flex-col divide-y divide-cream-200 dark:divide-ocean-800/60 ${compact ? 'flex-1 min-h-0 overflow-hidden' : ''}`}>
                                {displayedNews.map((item, idx) => (
                                    <li key={idx} className={compact ? 'flex-1 flex items-center' : ''}>
                                        <a
                                            href={item.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`w-full ${compact ? 'flex items-center justify-between gap-3 py-1 px-2 rounded-lg' : 'flex flex-col gap-1 p-2.5 rounded-xl'} hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 transition-colors group cursor-pointer`}
                                        >
                                            <h4 className={`${compact ? 'text-xs line-clamp-1 flex-1' : 'text-sm leading-snug'} font-bold text-ocean-950 dark:text-cream-100 tracking-tight group-hover:text-ocean-600 dark:group-hover:text-coral-400 transition-colors`}>
                                                {item.title}
                                            </h4>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <span className="text-[9px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-wider truncate max-w-[110px]">
                                                    {item.publisher}
                                                </span>
                                                <span className="text-[9px] text-ocean-600/60 dark:text-cream-400/60 font-medium whitespace-nowrap">
                                                    • {item.timeStr}
                                                </span>
                                            </div>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex items-center justify-center flex-1">
                                <span className="text-xs font-medium text-ocean-700/60 dark:text-cream-300/60">No recent news found for {ticker}.</span>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
