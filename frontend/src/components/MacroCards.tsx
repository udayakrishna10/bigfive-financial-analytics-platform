import { useEffect, useState } from 'react';
import { Globe, Loader2 } from 'lucide-react';
import { API_CONFIG } from '../config';

interface HistoryPoint {
    date: string;
    value: number;
}

interface Indicator {
    series_id: string;
    series_name: string;
    latest_date: string;
    latest_value: number;
    frequency: string;
    units: string;
    change_pct: number;
    history: HistoryPoint[];
    trend: 'up' | 'down' | 'stable';
}

export function MacroCards() {
    const [indicators, setIndicators] = useState<Indicator[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchIndicators = async () => {
            try {
                const response = await fetch(`${API_CONFIG.BASE_URL}/economic-indicators`);
                if (response.ok) {
                    const data = await response.json();
                    setIndicators(data.indicators || []);
                }
            } catch (error) {
                console.error('Failed to fetch macro indicators:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchIndicators();
    }, []);

    const formatValue = (value: number, units: string) => {
        if (value === undefined || value === null) return 'N/A';
        if (units.toLowerCase().includes('percent') || units.includes('%')) {
            return `${value.toFixed(2)}%`;
        }
        if (units.toLowerCase().includes('dollar')) {
            if (value > 1000) return `$${(value / 1000).toFixed(2)}T`;
            return `$${value.toLocaleString()}`;
        }
        return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    };

    const getIndicatorLabel = (id: string) => {
        switch (id) {
            case 'GDPC1': return 'GDP';
            case 'CPIAUCSL': return 'CPI';
            case 'UNRATE': return 'Unemp';
            case 'DFF': return 'Fed Rate';
            case 'DGS10': return '10Y Yield';
            case 'VIXCLS': return 'VIX';
            default: return id;
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {/* Header with Blue, Cream & Coral Gradient Background */}
            <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-3 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-sm flex-shrink-0">
                <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none"></div>
                <div className="relative flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                        <div className="p-1 bg-ocean-500/10 rounded-lg border border-ocean-500/20">
                            <Globe className="text-ocean-600 dark:text-ocean-300" size={14} />
                        </div>
                        <h2 className="text-sm font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">Economic Indicators</h2>
                    </div>
                    <span className="text-[9px] text-ocean-700 dark:text-cream-300 font-mono font-bold border border-cream-300 dark:border-ocean-700 px-1.5 py-0.5 rounded-lg bg-cream-100 dark:bg-ocean-800">
                        FRED
                    </span>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-28">
                    <Loader2 className="animate-spin text-coral-500" size={20} />
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-1.5 pr-1">
                    {indicators.map((indicator) => {
                        const change = indicator.change_pct || 0;
                        const isPositive = change > 0;
                        const isNegative = change < 0;
                        const displayVal = formatValue(indicator.latest_value, indicator.units);
                        const label = getIndicatorLabel(indicator.series_id);

                        return (
                            <div
                                key={indicator.series_id}
                                className="relative bg-cream-50/95 dark:bg-ocean-900/60 rounded-xl p-1 border border-cream-300/90 dark:border-ocean-700/50 hover:border-coral-400 dark:hover:border-coral-400/50 transition-all duration-300 hover:shadow-sm hover:shadow-coral-500/10 hover:-translate-y-0.5 flex flex-col justify-between items-center text-center overflow-hidden h-[54px] w-full z-10"
                            >
                                {/* Label */}
                                <div className="text-[8px] sm:text-[9px] font-black text-ocean-700/75 dark:text-cream-300/70 truncate leading-none w-full px-1 mt-1">
                                    {label}
                                </div>

                                {/* Value and Change Badge Row */}
                                <div className="flex justify-between items-center w-full px-1 pb-1 gap-1">
                                    {/* Value */}
                                    <div className="text-[10px] sm:text-xs font-black text-ocean-950 dark:text-cream-50 leading-none font-mono truncate">
                                        {displayVal}
                                    </div>

                                    {/* Change Badge */}
                                    <div className={`flex items-center justify-center px-1 py-0.5 rounded text-[7px] sm:text-[8px] font-bold font-mono leading-none truncate shrink-0
                                        ${isPositive ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300' :
                                          isNegative ? 'bg-coral-500/10 text-coral-600 dark:text-coral-400' :
                                          'bg-cream-200 text-ocean-700 dark:bg-ocean-800 dark:text-cream-300'}`}
                                    >
                                        <span>{change !== 0 ? `${isPositive ? '+' : ''}${change.toFixed(2)}%` : '0.00%'}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
