import { useState, useEffect } from 'react';
import { ChartSection } from './ChartSection';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { api, TickerData } from '../services/api';
import { TrendingUp, TrendingDown, Radio } from 'lucide-react';
import { getLogo } from '../helpers/logos';
import { SummaryStatistics } from './SummaryStatistics';
import { NewsList } from './NewsList';
import { FundamentalsCards } from './FundamentalsCards';

interface TickerTerminalProps {
    ticker: string;
    onTickerChange: (ticker: string) => void;
}

type TabType = 'Summary' | 'Chart' | 'Statistics' | 'News' | 'Fundamentals';

const AVAILABLE_TICKERS = ['AAPL', 'AMZN', 'META', 'NFLX', 'GOOGL', 'BTC', 'ETH'];

export function TickerTerminal({ ticker, onTickerChange }: TickerTerminalProps) {
    const [activeTab, setActiveTab] = useState<TabType>('Summary');
    const { realtimeData, isLive } = useRealtimeData();
    const [tickerInfo, setTickerInfo] = useState<TickerData | null>(null);

    useEffect(() => {
        api.getDashboard().then(data => {
            const match = data.tickers.find(t => t.ticker === ticker);
            if (match) setTickerInfo(match);
        });
    }, [ticker]);

    const livePoint = realtimeData[ticker];
    const price = livePoint?.price ?? tickerInfo?.close ?? 0;
    const change = livePoint?.daily_return ?? tickerInfo?.daily_return ?? 0;
    const isPositive = change >= 0;

    return (
        <div className="flex flex-col gap-2.5 w-full max-w-[1600px] mx-auto lg:h-full lg:min-h-0 lg:overflow-hidden">

            {/* 1. Compact Header Region */}
            <div className="bg-cream-50 dark:bg-ocean-900 px-4 py-2.5 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-sm flex flex-wrap justify-between items-center gap-3 shrink-0">
                <div className="flex gap-3 items-center min-w-0">
                    {getLogo(ticker) && (
                        <div className="w-9 h-9 bg-cream-100 dark:bg-ocean-800 rounded-xl p-1.5 border border-cream-300 dark:border-ocean-700 flex items-center justify-center shrink-0">
                            <img src={getLogo(ticker) || ""} alt={ticker} className="w-full h-full object-contain" />
                        </div>
                    )}
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <h1 className="text-xl font-black text-ocean-950 dark:text-cream-50 tracking-tight leading-none">
                            {ticker}
                        </h1>
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-md bg-coral-500/10 text-coral-600 dark:text-coral-400 border border-coral-500/20">
                            {['BTC', 'ETH'].includes(ticker) ? 'Crypto' : 'NASDAQ'}
                        </span>
                        <span className="hidden xl:inline text-xs text-ocean-700/75 dark:text-cream-300/70 font-medium">
                            {['BTC', 'ETH'].includes(ticker) ? 'Digital Asset • Spot • USD' : 'Equities • Real-Time Analytics • USD'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-2xl sm:text-3xl font-black text-ocean-950 dark:text-cream-50 tracking-tighter leading-none font-mono">
                        ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h2>
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold text-xs sm:text-sm ${isPositive ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300' : 'bg-coral-500/10 text-coral-600 dark:text-coral-400'}`}>
                        {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        <span>{isPositive ? '+' : '-'}{Math.abs(change).toFixed(2)}%</span>
                    </div>
                    {isLive ? (
                        <span className="flex items-center gap-1 text-[9px] uppercase tracking-widest font-black text-coral-600 dark:text-coral-400 bg-coral-500/10 px-2 py-0.5 rounded-full ring-1 ring-coral-500/25">
                            <Radio size={9} className="animate-pulse text-coral-500" /> Live
                        </span>
                    ) : (
                        <span className="text-[9px] uppercase tracking-widest font-bold text-ocean-700/70 dark:text-cream-300/70 bg-cream-200 dark:bg-ocean-800 px-2 py-0.5 rounded-full border border-cream-300 dark:border-ocean-700">
                            Snapshot
                        </span>
                    )}
                </div>
            </div>

            {/* 2. Combined Tab Navigation + Quick Ticker Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-300 dark:border-ocean-800 pb-1.5 shrink-0">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(['Summary', 'Chart', 'Statistics', 'News', 'Fundamentals'] as TabType[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-3.5 py-1.5 text-xs font-bold transition-all relative whitespace-nowrap ${activeTab === tab
                                ? 'text-ocean-700 dark:text-coral-400'
                                : 'text-ocean-700/60 hover:text-ocean-950 dark:text-cream-300/60 dark:hover:text-cream-100'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <div className="absolute -bottom-[7px] left-0 w-full h-0.5 bg-coral-500 rounded-t-full" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Quick Ticker Switcher Strip */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {AVAILABLE_TICKERS.map((t) => {
                        const isSelected = t === ticker;
                        return (
                            <button
                                key={t}
                                onClick={() => onTickerChange(t)}
                                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all border shrink-0 ${
                                    isSelected
                                        ? 'bg-ocean-600 text-cream-50 border-coral-400/60 shadow-sm'
                                        : 'bg-cream-50 dark:bg-ocean-900/60 text-ocean-800 dark:text-cream-200 border-cream-300 dark:border-ocean-800 hover:border-coral-400/60 hover:bg-cream-100'
                                }`}
                            >
                                {getLogo(t) && <img src={getLogo(t) || ''} alt={t} className="w-3 h-3 object-contain" />}
                                <span>{t}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 3. Tab Content Rendering Area */}
            <div className="flex-1 min-h-0 lg:overflow-hidden">
                {activeTab === 'Summary' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:h-full lg:min-h-0">
                        {/* Left Column: Chart & Compact News Feed */}
                        <div className="lg:col-span-8 flex flex-col gap-3 w-full min-w-0 lg:h-full lg:min-h-0">
                            <div className="flex-[3] min-h-[260px] lg:min-h-0 flex flex-col">
                                <ChartSection ticker={ticker} onTickerChange={onTickerChange} isEmbedded={true} />
                            </div>

                            {/* Embedded Compact News Feed */}
                            <div className="flex-[2] min-h-[200px] lg:min-h-0 flex flex-col">
                                <NewsList ticker={ticker} compact={true} />
                            </div>
                        </div>

                        {/* Right Column: Compact Key Statistics Grid */}
                        <div className="lg:col-span-4 lg:h-full lg:min-h-0">
                            <SummaryStatistics ticker={ticker} compact={true} />
                        </div>
                    </div>
                )}

                {activeTab === 'Chart' && (
                    <div className="min-h-[420px] lg:h-full lg:min-h-0 flex flex-col">
                        <ChartSection ticker={ticker} onTickerChange={onTickerChange} isEmbedded={false} />
                    </div>
                )}

                {activeTab === 'Statistics' && (
                    <div className="lg:h-full lg:min-h-0">
                        <SummaryStatistics ticker={ticker} columns={2} />
                    </div>
                )}

                {activeTab === 'News' && (
                    <div className="h-[520px] lg:h-full lg:min-h-0">
                        <NewsList ticker={ticker} />
                    </div>
                )}

                {activeTab === 'Fundamentals' && (
                    <div className="lg:h-full lg:min-h-0 lg:overflow-y-auto custom-scrollbar">
                        <FundamentalsCards ticker={ticker} />
                    </div>
                )}
            </div>

        </div>
    );
}
