import { useEffect, useState } from 'react';
import { Info, Globe, Loader2 } from 'lucide-react';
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
            {/* Header with Gradient Background */}
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950 p-3 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm flex-shrink-0">
                <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.05))]" style={{ backgroundSize: '30px 30px' }}></div>
                <div className="relative flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                        <div className="p-1 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                            <Globe className="text-emerald-500 dark:text-emerald-400" size={14} />
                        </div>
                        <h2 className="text-sm font-black bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">Macro Trends</h2>
                    </div>
                    <span className="text-[9px] text-gray-600 dark:text-slate-400 font-mono font-bold border border-gray-200 dark:border-slate-700 px-1.5 py-0.5 rounded-lg bg-white dark:bg-slate-800">
                        FRED
                    </span>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-28">
                    <Loader2 className="animate-spin text-emerald-500" size={20} />
                </div>
            ) : (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pr-1">
                    {indicators.map((indicator) => {
                        const change = indicator.change_pct || 0;
                        const isPositive = change > 0;
                        const isNegative = change < 0;
                        const displayVal = formatValue(indicator.latest_value, indicator.units);
                        const label = getIndicatorLabel(indicator.series_id);

                        return (
                            <div
                                key={indicator.series_id}
                                className="relative bg-white dark:bg-slate-800/50 rounded-xl p-1.5 border border-gray-200 dark:border-slate-700/50 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 transition-all duration-300 hover:shadow-sm hover:shadow-emerald-500/10 hover:-translate-y-0.5 flex flex-col justify-between items-center text-center overflow-hidden aspect-square w-full z-10"
                            >
                                <div className="absolute top-1 right-1 group/tooltip z-20">
                                    <Info className="w-2 h-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-help" />
                                    <div className="absolute right-0 bottom-full mb-1.5 w-32 p-1.5 bg-gray-900 text-white text-[8px] rounded shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50 text-center whitespace-normal leading-tight">
                                        {indicator.series_name} ({indicator.units})
                                    </div>
                                </div>

                                {/* Label */}
                                <div className="text-[8px] sm:text-[9px] font-black text-gray-500 dark:text-slate-400 truncate leading-none w-full px-1 mt-1">
                                    {label}
                                </div>

                                {/* Value */}
                                <div className="text-[10px] sm:text-xs font-black text-gray-900 dark:text-white leading-none font-mono w-full truncate">
                                    {displayVal}
                                </div>

                                {/* Change Badge */}
                                <div className={`flex items-center justify-center px-1 py-0.5 rounded text-[7px] sm:text-[8px] font-bold font-mono leading-none mb-1 max-w-full truncate
                                    ${isPositive ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                                      isNegative ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' :
                                      'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}
                                >
                                    <span>{change !== 0 ? `${isPositive ? '+' : ''}${change.toFixed(2)}%` : '0.00%'}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
