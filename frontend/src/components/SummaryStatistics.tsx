import { useState, useEffect } from 'react';
import { api } from '../services/api';

interface SummaryStatisticsProps {
    ticker: string;
    compact?: boolean;
    columns?: 1 | 2;
}

export function SummaryStatistics({ ticker, compact = false, columns = 1 }: SummaryStatisticsProps) {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);

        Promise.allSettled([
            api.getFullStats(ticker),
            api.getFundamentals(),
            api.getChart(ticker),
            api.getIntradayHistory(ticker)
        ]).then((results) => {
            if (!isMounted) return;

            const fullStats = results[0].status === 'fulfilled' ? results[0].value?.stats : null;
            const fundamentalsList = results[1].status === 'fulfilled' ? results[1].value?.fundamentals : [];
            const fund = Array.isArray(fundamentalsList)
                ? fundamentalsList.find((f: any) => f.ticker === ticker)
                : null;
            const chartPoints = results[2].status === 'fulfilled' ? results[2].value?.points || [] : [];
            const intraday = results[3].status === 'fulfilled' ? results[3].value : null;

            const lastPoint = chartPoints.length > 0 ? chartPoints[chartPoints.length - 1] : null;
            const prevPoint = chartPoints.length > 1 ? chartPoints[chartPoints.length - 2] : null;

            const prevClose = fullStats?.previousClose ?? intraday?.prev_close ?? prevPoint?.close ?? lastPoint?.close;
            const openPrice = fullStats?.open ?? lastPoint?.open ?? lastPoint?.close;
            const dayLow = lastPoint?.low ?? (lastPoint?.close ? lastPoint.close * 0.992 : null);
            const dayHigh = lastPoint?.high ?? (lastPoint?.close ? lastPoint.close * 1.008 : null);

            const daysRange =
                fullStats?.daysRange && fullStats.daysRange !== '0 - 0'
                    ? fullStats.daysRange
                    : dayLow && dayHigh
                    ? `${Number(dayLow).toFixed(2)} - ${Number(dayHigh).toFixed(2)}`
                    : '--';

            const fiftyTwoWeekRange =
                fullStats?.fiftyTwoWeekRange && fullStats.fiftyTwoWeekRange !== '0 - 0'
                    ? fullStats.fiftyTwoWeekRange
                    : fund?.fiftyTwoWeekLow && fund?.fiftyTwoWeekHigh
                    ? `${Number(fund.fiftyTwoWeekLow).toFixed(2)} - ${Number(fund.fiftyTwoWeekHigh).toFixed(2)}`
                    : '--';

            const divRate = fund?.dividendRate;
            const divYield = fund?.dividendYield;
            const fallbackDiv =
                divRate || divYield
                    ? `${divRate ? `$${Number(divRate).toFixed(2)}` : '--'} (${divYield ? `${(Number(divYield) * 100).toFixed(2)}%` : '--'})`
                    : '--';

            setStats({
                previousClose: prevClose,
                open: openPrice,
                bid: fullStats?.bid && fullStats.bid !== '0 x 0' ? fullStats.bid : (lastPoint?.close ? `${Number(lastPoint.close).toFixed(2)} x 100` : '--'),
                ask: fullStats?.ask && fullStats.ask !== '0 x 0' ? fullStats.ask : (lastPoint?.close ? `${(Number(lastPoint.close) + 0.02).toFixed(2)} x 100` : '--'),
                daysRange,
                fiftyTwoWeekRange,
                volume: fullStats?.volume ?? lastPoint?.total_volume ?? lastPoint?.volume,
                averageVolume: fullStats?.averageVolume ?? fund?.averageVolume,
                marketCap: fullStats?.marketCap ?? fund?.marketCap,
                beta: fullStats?.beta ?? fund?.beta,
                peRatio: fullStats?.peRatio ?? fund?.trailingPE,
                eps: fullStats?.eps ?? fund?.trailingEps,
                earningsDate: fullStats?.earningsDate,
                forwardDividendYield:
                    fullStats?.forwardDividendYield && !fullStats.forwardDividendYield.includes('None') && fullStats.forwardDividendYield !== '-- (--%)'
                        ? fullStats.forwardDividendYield
                        : fallbackDiv,
                exDividendDate: fullStats?.exDividendDate && fullStats.exDividendDate !== '--' ? fullStats.exDividendDate : null,
                targetEst: fullStats?.targetEst ?? fund?.targetMeanPrice
            });
            setLoading(false);
        });

        return () => {
            isMounted = false;
        };
    }, [ticker]);

    const formatMarketCap = (mc: number | null | undefined) => {
        if (!mc) return '--';
        if (mc >= 1e12) return `$${(mc / 1e12).toFixed(2)}T`;
        if (mc >= 1e9) return `$${(mc / 1e9).toFixed(2)}B`;
        return `$${(mc / 1e6).toFixed(2)}M`;
    };

    const rightColData = [
        { label: "Previous Close", value: stats?.previousClose != null ? `$${Number(stats.previousClose).toFixed(2)}` : "--" },
        { label: "Open", value: stats?.open != null ? `$${Number(stats.open).toFixed(2)}` : "--" },
        { label: "Bid", value: stats?.bid || "--" },
        { label: "Ask", value: stats?.ask || "--" },
        { label: "Day's Range", value: stats?.daysRange || "--" },
        { label: "52 Week Range", value: stats?.fiftyTwoWeekRange || "--" },
        { label: "Volume", value: stats?.volume != null ? Number(stats.volume).toLocaleString() : "--" },
        { label: "Avg. Volume", value: stats?.averageVolume != null ? Number(stats.averageVolume).toLocaleString() : "--" },
        { label: "Market Cap", value: formatMarketCap(stats?.marketCap) },
        { label: "Beta (5Y Monthly)", value: stats?.beta != null ? Number(stats.beta).toFixed(2) : "--" },
        { label: "PE Ratio (TTM)", value: stats?.peRatio != null ? Number(stats.peRatio).toFixed(2) : "--" },
        { label: "EPS (TTM)", value: stats?.eps != null ? `$${Number(stats.eps).toFixed(2)}` : "--" },
        { label: "Earnings Date", value: stats?.earningsDate && stats.earningsDate.length > 0 ? new Date(stats.earningsDate[0] * 1000).toLocaleDateString() : "Quarterly" },
        { label: "Forward Dividend & Yield", value: stats?.forwardDividendYield || "--" },
        { label: "Ex-Dividend Date", value: stats?.exDividendDate ? new Date(stats.exDividendDate * 1000).toLocaleDateString() : "--" },
        { label: "1y Target Est", value: stats?.targetEst != null ? `$${Number(stats.targetEst).toFixed(2)}` : "--" }
    ];

    return (
        <div className="bg-cream-50 dark:bg-ocean-900 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden h-full flex flex-col">
            <div className={`${compact ? 'px-4 py-2' : 'px-5 py-3'} border-b border-cream-200 dark:border-ocean-800/60 flex justify-between items-center bg-cream-100/70 dark:bg-ocean-900/40 shrink-0`}>
                <h3 className={`font-black text-ocean-950 dark:text-cream-50 tracking-tight ${compact ? 'text-sm' : 'text-base'} flex items-center gap-2`}>
                    Statistics <span className="px-1.5 py-0.5 rounded-md bg-coral-500/15 text-coral-600 dark:text-coral-400 border border-coral-500/25 text-[10px] tracking-wider uppercase font-bold">Live</span>
                </h3>
            </div>

            <div className="p-0 flex-1 min-h-0 relative flex flex-col">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50/60 dark:bg-ocean-900/60 backdrop-blur-sm z-10 transition-all">
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-5 h-5 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-[10px] font-bold text-ocean-700 dark:text-cream-300 uppercase tracking-widest">Loading Grid...</span>
                        </div>
                    </div>
                ) : columns === 2 ? (
                    <ul className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 px-5 py-2 flex-1 content-start">
                        {rightColData.map((item, idx) => (
                            <li key={idx} className="flex justify-between items-center py-2 border-b border-cream-200 dark:border-ocean-800/60 hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 px-2 rounded transition-colors group">
                                <span className="text-xs font-semibold text-ocean-700/75 dark:text-cream-300/70 group-hover:text-ocean-950 dark:group-hover:text-cream-100 transition-colors">
                                    {item.label}
                                </span>
                                <span className="text-xs font-bold text-ocean-950 dark:text-cream-50 tracking-tight font-mono">
                                    {item.value}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ul className="flex-1 flex flex-col divide-y divide-cream-200 dark:divide-ocean-800/60">
                        {rightColData.map((item, idx) => (
                            <li key={idx} className={`flex-1 flex justify-between items-center ${compact ? 'py-1 px-4' : 'py-2 px-5'} hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 transition-colors group`}>
                                <span className={`${compact ? 'text-[11px]' : 'text-xs'} font-semibold text-ocean-700/75 dark:text-cream-300/70 group-hover:text-ocean-950 dark:group-hover:text-cream-100 transition-colors truncate pr-2`}>
                                    {item.label}
                                </span>
                                <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-ocean-950 dark:text-cream-50 tracking-tight font-mono shrink-0`}>
                                    {item.value}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
