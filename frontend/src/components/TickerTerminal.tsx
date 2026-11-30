import { useState, useEffect } from 'react';
import { ChartSection } from './ChartSection';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { api, TickerData } from '../services/api';
import { TrendingUp, TrendingDown, Radio } from 'lucide-react';
import { getLogo } from '../helpers/logos';
import { SummaryStatistics } from './SummaryStatistics';
import { NewsList } from './NewsList';
import { CommunityAnalysis } from './CommunityAnalysis';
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
        <div className="flex flex-col gap-4 w-full max-w-[1600px] mx-auto min-h-[calc(100vh-140px)]">

            {/* Quick Ticker Switcher Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {AVAILABLE_TICKERS.map((t) => {
                    const isSelected = t === ticker;
                    return (
                        <button
                            key={t}
                            onClick={() => onTickerChange(t)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition-all border ${
                                isSelected
                                    ? 'bg-gradient-to-r from-ocean-600 to-ocean-700 text-cream-50 border-coral-400/60 shadow-md shadow-ocean-600/20'
                                    : 'bg-cream-50/90 dark:bg-ocean-900/50 text-ocean-800 dark:text-cream-200 border-cream-300 dark:border-ocean-800 hover:border-coral-400/60 hover:bg-cream-100'
                            }`}
                        >
                            {getLogo(t) && <img src={getLogo(t) || ''} alt={t} className="w-3.5 h-3.5 object-contain" />}
                            <span>{t}</span>
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-coral-400 ml-0.5" />}
                        </button>
                    );
                })}
            </div>

            {/* 1. Header Region - Blue, Cream & Coral Touch */}
            <div className="bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-6 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-md shadow-ocean-900/5 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative overflow-hidden">
                <div className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-15 pointer-events-none ${isPositive ? 'bg-ocean-500' : 'bg-coral-500'}`} />

                <div className="relative z-10 flex gap-4 items-center">
                    {getLogo(ticker) && (
                        <div className="w-16 h-16 bg-cream-50 dark:bg-ocean-800/90 rounded-xl p-2.5 border border-cream-300 dark:border-ocean-700 flex items-center justify-center shadow-sm">
                            <img src={getLogo(ticker) || ""} alt={ticker} className="w-full h-full object-contain" />
                        </div>
                    )}
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-3xl font-black text-ocean-950 dark:text-cream-50 tracking-tight">
                                {ticker}
                            </h1>
                            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded-md bg-coral-500/10 text-coral-600 dark:text-coral-400 border border-coral-500/20">
                                {['BTC', 'ETH'].includes(ticker) ? 'Crypto' : 'NASDAQ'}
                            </span>
                        </div>
                        <p className="text-sm text-ocean-700/80 dark:text-cream-300/70 font-medium mt-0.5">
                            {['BTC', 'ETH'].includes(ticker) ? 'Digital Asset • Spot • USD' : 'Equities • Real-Time Analytics • USD'}
                        </p>
                    </div>
                </div>

                <div className="relative z-10 flex flex-col items-start md:items-end">
                    <div className="flex items-end gap-3">
                        <h2 className="text-5xl font-black text-ocean-950 dark:text-cream-50 tracking-tighter">
                            ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h2>
                        <div className={`flex items-center gap-1.5 mb-1.5 px-2.5 py-1 rounded-xl font-bold text-base ${isPositive ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300' : 'bg-coral-500/10 text-coral-600 dark:text-coral-400'}`}>
                            {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                            <span>{isPositive ? '+' : '-'}{Math.abs(change).toFixed(2)}%</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mt-1.5">
                        {isLive ? (
                            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-black text-coral-600 dark:text-coral-400 bg-coral-500/10 px-2.5 py-0.5 rounded-full ring-1 ring-coral-500/25">
                                <Radio size={10} className="animate-pulse text-coral-500" /> Market Open (Real-Time)
                            </span>
                        ) : (
                            <span className="text-[10px] uppercase tracking-widest font-bold text-ocean-700/70 dark:text-cream-300/70 bg-cream-200 dark:bg-ocean-800 px-2.5 py-0.5 rounded-full border border-cream-300 dark:border-ocean-700">
                                Market Snapshot
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. Top-Level Tab Navigation */}
            <div className="flex items-center gap-1 border-b border-cream-300 dark:border-ocean-800 pb-px overflow-x-auto no-scrollbar">
                {(['Summary', 'Chart', 'Statistics', 'News', 'Fundamentals'] as TabType[]).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-5 py-3 text-sm font-bold transition-all relative whitespace-nowrap ${activeTab === tab
                            ? 'text-ocean-700 dark:text-coral-400'
                            : 'text-ocean-700/60 hover:text-ocean-950 dark:text-cream-300/60 dark:hover:text-cream-100'
                            }`}
                    >
                        {tab}
                        {activeTab === tab && (
                            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-ocean-600 to-coral-500 rounded-t-full" />
                        )}
                    </button>
                ))}
            </div>

            {/* 3. Tab Content Rendering Area */}
            <div className="flex-1 mt-2">
                {activeTab === 'Summary' && (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Left Column: Chart & News Feed */}
                        <div className="xl:col-span-2 flex flex-col gap-6 w-full">
                            <div className="bg-cream-50/90 dark:bg-ocean-900/50 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden p-1">
                                <ChartSection ticker={ticker} onTickerChange={onTickerChange} isEmbedded={true} />
                            </div>

                            {/* Embedded News Feed */}
                            <div className="min-h-[300px] h-[400px]">
                                <NewsList ticker={ticker} />
                            </div>
                        </div>

                        {/* Right Column: Key Statistics Grid */}
                        <div className="xl:col-span-1 h-full animate-in fade-in slide-in-from-right-4 duration-700 delay-100">
                            <SummaryStatistics ticker={ticker} />
                        </div>
                    </div>
                )}

                {activeTab === 'Chart' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <ChartSection ticker={ticker} onTickerChange={onTickerChange} isEmbedded={false} />
                    </div>
                )}

                {activeTab === 'Statistics' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <SummaryStatistics ticker={ticker} />
                    </div>
                )}

                {activeTab === 'News' && (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="xl:col-span-2">
                            <CommunityAnalysis ticker={ticker} />
                        </div>
                        <div className="xl:col-span-1 h-[800px]">
                            <NewsList ticker={ticker} />
                        </div>
                    </div>
                )}

                {activeTab === 'Fundamentals' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <FundamentalsCards ticker={ticker} />
                    </div>
                )}
            </div>

        </div>
    );
}
