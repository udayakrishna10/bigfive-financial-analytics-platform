import { useEffect, useState, useMemo } from 'react';
import { ComposedChart, Area, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { api } from '../services/api';
import { getLogo } from '../helpers/logos';
import { Layers, Activity, BarChart2, Radio } from 'lucide-react';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { FundamentalsCards } from './FundamentalsCards';

interface ChartSectionProps {
  ticker?: string;
  onTickerChange?: (ticker: string) => void;
  isEmbedded?: boolean;
}

export const ChartSection = ({ ticker: propTicker, onTickerChange, isEmbedded }: ChartSectionProps) => {
  const [internalTicker, setInternalTicker] = useState('AAPL');
  const ticker = propTicker || internalTicker;

  const handleTickerChange = (t: string) => {
    if (onTickerChange) {
      onTickerChange(t);
    } else {
      setInternalTicker(t);
    }
  };

  const { realtimeData, isLive, latency } = useRealtimeData();
  const [allPoints, setAllPoints] = useState<any[]>([]);
  const [intradayPoints, setIntradayPoints] = useState<any[]>([]);
  const [intradayLoaded, setIntradayLoaded] = useState(false);
  const [intradayPrevClose, setIntradayPrevClose] = useState<number | null>(null);
  const [range, setRange] = useState('1D');


  // Indicator Toggles
  const [showBB, setShowBB] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  const [showVolume, setShowVolume] = useState(true);

  useEffect(() => {
    api.getChart(ticker)
      .then(data => {
        // Normalize historical volume keys to ensure visibility
        const pts = (data.points || []).map((p: any) => ({
          ...p,
          total_volume: p.total_volume ?? p.volume ?? 0,
          volume: p.volume ?? p.total_volume ?? 0
        }));
        setAllPoints(pts);
      })
      .catch(err => {
        console.error('Failed to fetch chart data:', err);
      });
  }, [ticker]);

  useEffect(() => {
    if (range === '1D') {
      let isCancelled = false;
      setIntradayPoints([]);          // clear stale data on ticker/range change
      setIntradayLoaded(false);
      setIntradayPrevClose(null);
      api.getIntradayHistory(ticker)
        .then(data => {
          if (isCancelled) return;
          let cumVol = 0;
          const pts = (data.points || []).map((p: any) => {
            const v = p.volume ?? p.total_volume ?? 0;
            cumVol += v;
            return {
              ...p,
              close: p.close || p.price,
              volume: v,                           // map to standard volume key
              volumeSqrt: Math.sqrt(v),            // pre-calculate for chart
              cumulative_volume: cumVol,
              timestamp: new Date(p.timestamp).getTime()
            };
          });
          setIntradayPoints(pts);
          // Store the authoritative prev_close from the API response
          if (data.prev_close != null) {
            setIntradayPrevClose(Number(data.prev_close));
          }
          setIntradayLoaded(true);
        })
        .catch(err => {
          if (isCancelled) return;
          console.error('Failed to fetch intraday history:', err);
          setIntradayLoaded(true);
        });
      return () => {
        isCancelled = true;
      };
    }
  }, [ticker, range]);

  // If 1D intraday returns no points (e.g., upstream rate limit / market holiday), fall back to recent daily history
  const effectiveRange =
    range === '1D' &&
    intradayLoaded &&
    intradayPoints.length === 0 &&
    !(isLive && realtimeData[ticker]) &&
    allPoints.length > 0
      ? '7D'
      : range;

  // Append live tick to base data
  const activePoints = useMemo(() => {
    let baseData = effectiveRange === '1D' ? intradayPoints : allPoints;

    if (effectiveRange !== '1D') {
      const sliceMap: Record<string, number> = { '7D': 7, '1M': 30, '3M': 90, '6M': 180 };
      baseData = baseData.slice(-(sliceMap[effectiveRange] ?? 90));
    }

    const liveTick = realtimeData[ticker];
    if (!liveTick || !isLive) return baseData;

    const lastPoint = baseData[baseData.length - 1];

    // For 7D+ charts, avoid blindly appending a new day every tick by using local timezone dates.
    const trade_date_str = new Date(liveTick.timestamp).toLocaleDateString('en-CA'); // 'YYYY-MM-DD' in local UI timezone
    const lastPointDateStr = lastPoint?.trade_date?.length === 10 ? lastPoint.trade_date : new Date(lastPoint?.trade_date || lastPoint?.timestamp || Date.now()).toLocaleDateString('en-CA');

    const liveTime = new Date(liveTick.timestamp).getTime();
    const lastPointTime = lastPoint?.timestamp ?? (lastPoint?.trade_date ? new Date(lastPoint.trade_date).getTime() : 0);

    const isCrypto = ['BTC', 'ETH'].includes(ticker);

    // Get NY time to check market hours (9:30 AM - 4:00 PM ET)
    const nyTimeStr = new Date(liveTick.timestamp).toLocaleString('en-US', { timeZone: 'America/New_York' });
    const nyDate = new Date(nyTimeStr);
    const nyHour = nyDate.getHours();
    const nyMin = nyDate.getMinutes();
    const dayOfWeek = nyDate.getDay(); // 0 is Sunday, 6 is Saturday

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isBeforeOpen = nyHour < 9 || (nyHour === 9 && nyMin < 30);
    const isAfterClose = nyHour >= 16;

    const isMarketClosed = !isCrypto && (isWeekend || isBeforeOpen || isAfterClose);

    const isNewDay = effectiveRange !== '1D' && liveTime > lastPointTime && trade_date_str > lastPointDateStr && !isMarketClosed;

    const livePoint = {
      ...(lastPoint ?? {}),
      close: liveTick.price,
      prev_close: liveTick.prev_close ?? lastPoint?.prev_close,
      daily_return: liveTick.daily_return,
      trade_date: effectiveRange === '1D' ? liveTick.timestamp : trade_date_str,
      timestamp: new Date(liveTick.timestamp).getTime(),
      volume: effectiveRange === '1D' ? (lastPoint?.volume ?? 0) : (liveTick.volume ?? liveTick.volume_24h ?? (isNewDay ? 0 : lastPoint?.volume)),
      volumeSqrt: effectiveRange === '1D' ? Math.sqrt(liveTick.volume ?? liveTick.volume_24h ?? 0) : 0,
      total_volume: liveTick.volume_24h ?? liveTick.volume ?? (isNewDay ? 0 : lastPoint?.total_volume),
      cumulative_volume: liveTick.volume_24h ?? (isNewDay ? 0 : lastPoint?.cumulative_volume),
      isLive: true
    };

    if (!lastPoint) return [livePoint];

    if (effectiveRange !== '1D') {
      if (isNewDay) {
        return [...baseData, livePoint];
      } else {
        // Not a new day trading session: update last bar's price but preserve its identity
        const newData = [...baseData];
        const lastBar = newData[newData.length - 1];

        // Exclude trade_date and timestamp from live merge if it's the weekend for stocks
        const { trade_date, timestamp, ...liveMetrics } = livePoint;
        newData[newData.length - 1] = {
          ...lastBar,
          ...liveMetrics,
          // Explicitly keep original date/time if it's a weekend for stocks
          trade_date: isMarketClosed ? lastBar.trade_date : (livePoint.trade_date || lastBar.trade_date),
          timestamp: isMarketClosed ? lastBar.timestamp : (livePoint.timestamp || lastBar.timestamp)
        };
        return newData;
      }
    }

    const isNewer = liveTime > (lastPoint.timestamp || 0);
    if (isNewer && !isMarketClosed) return [...baseData, livePoint];

    // Same or older minute: update last bar in-place
    const newData = [...baseData];
    newData[newData.length - 1] = { ...newData[newData.length - 1], ...livePoint };
    return newData;
  }, [allPoints, intradayPoints, effectiveRange, realtimeData, ticker, isLive]);

  // `points` is a direct alias of activePoints (no extra render cycle)
  const points = activePoints;
  const referencePrice = useMemo(() => {
    if (points.length === 0) return null;
    if (effectiveRange !== '1D') return points[0]?.close;
    // Priority: API-provided prev_close (most reliable, ticker-specific)
    // → prev_close embedded in points → realtime feed → first candle close
    if (intradayPrevClose != null) return intradayPrevClose;
    const pointWithRef = points.find(p => p.prev_close != null && p.prev_close > 0);
    if (pointWithRef?.prev_close) return pointWithRef.prev_close;
    const rtPrev = realtimeData[ticker]?.prev_close;
    if (rtPrev && rtPrev > 0) return rtPrev;
    return points[0]?.close;
  }, [points, effectiveRange, ticker, realtimeData, intradayPrevClose]);

  // Compute current price and performance vs prev_close for 1D view
  const currentPrice = useMemo(() => {
    if (points.length === 0) return null;
    return points[points.length - 1]?.close || null;
  }, [points]);

  const isGaining = useMemo(() => {
    if (!referencePrice || !currentPrice) return null;
    return currentPrice >= referencePrice;
  }, [referencePrice, currentPrice]);

  // Calculate % change for display
  const percentChangeForDisplay = useMemo(() => {
    if (!referencePrice || !currentPrice) {
      if (effectiveRange === '1D') {
        // Fallback to realtime data or historical daily_return
        return realtimeData[ticker]?.daily_return ?? (points.length > 0 ? points[points.length - 1]?.daily_return : null);
      }
      return null;
    }
    const sign = currentPrice >= referencePrice ? 1 : -1;
    return sign * Math.abs(((currentPrice - referencePrice) / referencePrice) * 100);
  }, [effectiveRange, referencePrice, currentPrice, realtimeData, ticker, points]);

  const comparisonText = effectiveRange === '1D' ? 'vs prev close' : `vs ${effectiveRange.toLowerCase()} ago`;

  const timeDomain = useMemo((): [number, number] | undefined => {
    if (effectiveRange !== '1D') return undefined;

    const isCrypto = ['BTC', 'ETH'].includes(ticker);

    if (isCrypto) {
      // Crypto is 24/7 — anchor to UTC midnight of the last data point's day
      let referenceDay = new Date();
      if (points && points.length > 0) {
        const lastPoint = points[points.length - 1];
        const t = lastPoint.timestamp != null ? lastPoint.timestamp : 0;
        referenceDay = new Date(t);
      }
      // Get YYYY-MM-DD in UTC
      const utcDateStr = referenceDay.toISOString().slice(0, 10);
      const start = new Date(`${utcDateStr}T00:00:00Z`).getTime();
      const end = new Date(`${utcDateStr}T23:59:59Z`).getTime();
      return [start, end];
    } else {
      // Stocks: 9:30 AM - 4:00 PM ET. Use last intraday data point's date to handle weekends/holidays.
      let referenceDateStr = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York' });
      if (intradayPoints && intradayPoints.length > 0) {
        const lastHist = intradayPoints[intradayPoints.length - 1];
        const t = lastHist.timestamp != null ? lastHist.timestamp : new Date(lastHist.trade_date || new Date()).getTime();
        referenceDateStr = new Date(t).toLocaleDateString('en-US', { timeZone: 'America/New_York' });
      }

      const pad = (n: number) => n.toString().padStart(2, '0');
      const [month, day, year] = referenceDateStr.split('/').map(Number);
      const dateStr = `${year}-${pad(month)}-${pad(day)}`;

      // Determine NY timezone offset dynamically (handles DST)
      const isDST = new Date(`${dateStr}T12:00:00Z`).toLocaleTimeString('en-US', { timeZoneName: 'short', timeZone: 'America/New_York' }).includes('EDT');
      const offset = isDST ? '-04:00' : '-05:00';

      const start = new Date(`${dateStr}T09:30:00${offset}`).getTime();
      const end = new Date(`${dateStr}T16:00:00${offset}`).getTime();
      return [start, end];
    }
  }, [effectiveRange, ticker, points, intradayPoints]);


  // Build 1D chartData with crossover interpolation and two split-color fields
  const chartData = useMemo(() => {
    if (effectiveRange !== '1D' || !referencePrice) return points;

    const isCrypto = ['BTC', 'ETH'].includes(ticker);
    let targetDateET = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York' });
    let targetDateUTC = new Date().toISOString().slice(0, 10);
    if (points && points.length > 0) {
      const refPoint = (!isCrypto && intradayPoints && intradayPoints.length > 0)
        ? intradayPoints[intradayPoints.length - 1]
        : points[points.length - 1];
      const t = refPoint.timestamp != null ? refPoint.timestamp : new Date(refPoint.trade_date || new Date()).getTime();
      if (isCrypto) {
        targetDateUTC = new Date(t).toISOString().slice(0, 10);
      } else {
        targetDateET = new Date(t).toLocaleDateString('en-US', { timeZone: 'America/New_York' });
      }
    }
    const todayOnly = points.filter((p: any) => {
      const t = p.timestamp != null ? p.timestamp : new Date(p.trade_date || p.timestamp).getTime();
      const dateStr = isCrypto
        ? new Date(t).toISOString().slice(0, 10)
        : new Date(t).toLocaleDateString('en-US', { timeZone: 'America/New_York' });
      return isCrypto ? dateStr === targetDateUTC : dateStr === targetDateET;
    });

    const ref = referencePrice;
    const result: any[] = [];

    for (let i = 0; i < todayOnly.length; i++) {
      const p = todayOnly[i];
      const close = p.close ?? 0;

      // Insert interpolated crossover point when the line crosses the reference
      if (i > 0) {
        const prev = todayOnly[i - 1];
        const prevClose = prev.close ?? 0;
        const wasAbove = prevClose >= ref;
        const isAbove = close >= ref;
        if (wasAbove !== isAbove) {
          const frac = (ref - prevClose) / (close - prevClose);
          const crossTs = Math.round(prev.timestamp + frac * (p.timestamp - prev.timestamp));
          result.push({
            ...p, timestamp: crossTs, close: ref,
            volume: 0, volumeSqrt: 0,
            closeAbove: ref, closeBelow: ref,
            greenY: ref, redY: ref,
          });
        }
      }

      result.push({
        ...p,
        closeAbove: close >= ref ? close : null,   // green segment
        closeBelow: close < ref ? close : null,   // red segment
        greenY: close > ref ? close : ref,
        redY: close < ref ? close : ref,
        // Sqrt-transform volume so 9:30 spike doesn't dominate the histogram
        volumeSqrt: Math.sqrt(p.volume || 0),
      });
    }

    return result;
  }, [points, effectiveRange, referencePrice, ticker, intradayPoints]);



  const xTickFormatter = (val: any) => {
    if (effectiveRange === '1D') {
      const date = new Date(val);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    // For trade_date (YYYY-MM-DD), parse manually if it's strictly a 10 char string
    if (typeof val === 'string' && val.length === 10 && val.includes('-')) {
      const [year, month, day] = val.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    const date = new Date(val);
    if (typeof val === 'number') {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderLiveDot = (props: any) => {
    const { cx, cy, payload, index, value, dataKey } = props;

    // Only render the pulsing dot on the very last active live tick for 1D chart
    if (effectiveRange !== '1D' || !payload.isLive || index !== chartData.length - 1 || value == null) {
      return <svg key={`empty-dot-${index}`}></svg>;
    }

    const isAbove = payload.close >= (referencePrice || 0);

    // Prevent double drawing. Only draw the dot for the matching split-line 
    if ((isAbove && dataKey === 'closeBelow') || (!isAbove && dataKey === 'closeAbove')) {
      return <svg key={`empty-dot-${index}`}></svg>;
    }

    const color = isAbove ? '#2274CD' : '#F96144'; // ocean blue or coral

    return (
      <svg x={cx - 6} y={cy - 6} width={12} height={12} overflow="visible" key={`live-dot-${index}`}>
        <circle cx="6" cy="6" r="4" fill={color} />
        <circle cx="6" cy="6" r="6" fill={color} className="animate-ping origin-center opacity-75" />
        <circle cx="6" cy="6" r="1.5" fill="#FDFBF7" />
      </svg>
    );
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/50 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 border border-cream-300 dark:border-ocean-800/70 p-4 md:p-5 rounded-2xl backdrop-blur-xl shadow-lg shadow-ocean-900/5">
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
      <div className="relative flex flex-col xl:flex-row justify-between items-start mb-5 gap-5">

        {/* Left Side: Branding + Time + Price */}
        <div className="flex flex-col sm:flex-row w-full xl:w-auto gap-4 justify-between sm:items-center">

          <div className="flex items-start md:items-center gap-3 shrink-0 min-w-0">
            {getLogo(ticker) && <img src={getLogo(ticker) || ""} alt={ticker} className="w-10 h-10 object-contain shrink-0 mt-1 sm:mt-0" />}
            <div className="flex flex-col min-w-0">
              <h2 className="text-[16px] sm:text-lg font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent truncate">Market Momentum</h2>

              {/* Time Range Selector */}
              <div className="flex gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 overflow-x-auto pb-1 scrollbar-hide">
                {['1D', '7D', '1M', '3M', '6M'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-2.5 sm:px-3 py-1 text-[9px] sm:text-[10px] font-bold rounded-lg transition-all border whitespace-nowrap flex items-center gap-1.5 ${effectiveRange === r
                      ? 'bg-gradient-to-r from-ocean-600 to-ocean-700 text-cream-50 border-coral-400/50 shadow-md shadow-ocean-600/20'
                      : 'bg-cream-100 dark:bg-ocean-800/70 text-ocean-800 dark:text-cream-200 border-cream-300 dark:border-ocean-700 hover:border-coral-400/50 hover:bg-cream-200/70 dark:hover:bg-ocean-800'
                      }`}
                  >
                    {r === '1D' && isLive && <Radio size={10} className="animate-pulse text-coral-300" />}
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Real-time Momentum Header (Price) */}
          <div className="flex flex-col items-start sm:items-end shrink-0 pl-1 sm:pl-0">
            <div className="flex items-baseline gap-2 sm:gap-3">
              <span className={`text-2xl sm:text-3xl font-black ${(percentChangeForDisplay ?? 0) >= 0 ? 'text-ocean-700 dark:text-ocean-300' : 'text-coral-600 dark:text-coral-400'}`}>
                ${currentPrice?.toFixed(2) || realtimeData[ticker]?.price?.toFixed(2) || (points.length > 0 ? points[points.length - 1].close.toFixed(2) : '0.00')}
              </span>
              <div className="flex flex-col items-start">
                <span className={`text-sm sm:text-lg font-black ${(percentChangeForDisplay ?? 0) >= 0 ? 'text-ocean-600 dark:text-ocean-300' : 'text-coral-600 dark:text-coral-400'}`}>
                  {(percentChangeForDisplay ?? 0) >= 0 ? '+' : ''}{(percentChangeForDisplay ?? 0).toFixed(2)}%
                </span>
                <span className="text-[8px] sm:text-[9px] text-ocean-700/70 dark:text-cream-300/70 font-semibold uppercase tracking-wider">
                  {comparisonText}
                </span>
              </div>
            </div>
            <span className="text-[9px] sm:text-[10px] text-ocean-700/70 dark:text-cream-300/60 font-bold uppercase tracking-widest whitespace-nowrap mt-1">
              {(realtimeData[ticker] || isLive) ? 'Live Market Momentum' : 'Historical Snapshot'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full xl:w-auto">
          {/* Indicator Toggles — some are hidden in 1D as they have no intraday data */}
          <div className="flex items-center gap-2 p-1 bg-cream-100 dark:bg-ocean-800/80 rounded-xl border border-cream-300 dark:border-ocean-700">
            <button
              onClick={() => setShowVolume(!showVolume)}
              className={`p-2 rounded-lg transition-all ${showVolume ? 'bg-cream-50 dark:bg-ocean-700 text-ocean-600 dark:text-ocean-300 shadow-sm' : 'text-ocean-600/50 hover:text-ocean-800 dark:text-cream-300/50 dark:hover:text-cream-100'}`}
              title="Toggle Volume"
            >
              <BarChart2 size={16} />
            </button>
            {effectiveRange !== '1D' && (
              <>
                <button
                  onClick={() => setShowBB(!showBB)}
                  className={`p-2 rounded-lg transition-all ${showBB ? 'bg-cream-50 dark:bg-ocean-700 text-coral-500 shadow-sm' : 'text-ocean-600/50 hover:text-ocean-800 dark:text-cream-300/50 dark:hover:text-cream-100'}`}
                  title="Toggle SMA 20 / SMA 50 + Bollinger Bands"
                >
                  <Layers size={16} />
                </button>
                <button
                  onClick={() => setShowMACD(!showMACD)}
                  className={`p-2 rounded-lg transition-all ${showMACD ? 'bg-cream-50 dark:bg-ocean-700 text-coral-600 dark:text-coral-400 shadow-sm' : 'text-ocean-600/50 hover:text-ocean-800 dark:text-cream-300/50 dark:hover:text-cream-100'}`}
                  title="Toggle MACD"
                >
                  <Activity size={16} />
                </button>
              </>
            )}
          </div>

          {!isEmbedded && (
            <div className="flex gap-4 items-center w-full md:w-auto">
              <select value={ticker} onChange={(e) => handleTickerChange(e.target.value)} className="bg-cream-50 dark:bg-ocean-800 text-ocean-950 dark:text-cream-50 rounded-xl px-4 py-2 outline-none text-sm font-bold w-full md:w-auto border border-cream-300 dark:border-ocean-700 focus:ring-2 focus:ring-coral-500/30">
                {["AAPL", "AMZN", "META", "NFLX", "GOOGL", "BTC", "ETH"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>

              {points.length > 0 && points[points.length - 1].rsi_14 && (
                <div className="flex flex-col items-end min-w-[80px]">
                  <span className="text-[10px] text-ocean-700/70 dark:text-cream-300/70 font-bold uppercase">RSI (14)</span>
                  <span className={`text-lg font-bold leading-none ${points[points.length - 1].rsi_14 > 70 ? 'text-coral-600 dark:text-coral-400' :
                    points[points.length - 1].rsi_14 < 30 ? 'text-ocean-600 dark:text-ocean-300' :
                      'text-ocean-950 dark:text-cream-50'
                    }`}>
                    {points[points.length - 1].rsi_14.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full">
        {/* Main Price Chart */}
        <div className={`w-full transition-all duration-500 ${showMACD ? 'h-[350px]' : (isEmbedded ? 'h-[400px]' : 'h-[500px]')}`}>
          <ResponsiveContainer width="100%" height={showMACD ? 350 : (isEmbedded ? 400 : 500)}>
            <ComposedChart data={effectiveRange === '1D' && referencePrice ? chartData : points} margin={{ top: 10, right: 0, left: 0, bottom: 0 }} syncId="priceChart">
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2274CD" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2274CD" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPriceGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2274CD" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#2274CD" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPriceRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F96144" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#F96144" stopOpacity={0} />
                </linearGradient>

              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#134686" vertical={false} opacity={0.12} />

              <XAxis
                dataKey={effectiveRange === '1D' ? 'timestamp' : 'trade_date'}
                type={effectiveRange === '1D' ? 'number' : 'category'}
                domain={timeDomain}
                allowDataOverflow={true}
                tick={{ fontSize: 10, fill: '#64748b' }}
                tickFormatter={xTickFormatter}
                minTickGap={effectiveRange === '1D' ? 60 : 30}
                hide={showMACD}
              />

              <YAxis
                yAxisId="left"
                domain={['auto', 'auto']}
                stroke="#64748b"
                fontSize={10}
                tickFormatter={(val) => val.toFixed(0)}
                width={40}
                tickLine={false}
                axisLine={false}
              />

              {showVolume && <YAxis yAxisId="volume" orientation="right" domain={[0, (dataMax: number) => dataMax * 3]} hide />}

              <Tooltip
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '8px', padding: '8px' }}
                itemStyle={{ fontSize: '11px', color: '#e2e8f0' }}
                labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '4px', fontWeight: 600 }}
                labelFormatter={(label) => {
                  if (effectiveRange === '1D') {
                    const date = new Date(label);
                    const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                    const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
                    return `${dateStr} • ${timeStr}`;
                  }

                  // Handle YYYY-MM-DD trade_date
                  if (typeof label === 'string' && label.length === 10 && label.includes('-')) {
                    const [year, month, day] = label.split('-').map(Number);
                    const date = new Date(year, month - 1, day);
                    return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
                  }

                  const date = new Date(label);
                  return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
                }}
                formatter={(value: any, name: any) => {
                  // Hide internal series keys — only expose user-meaningful data
                  const hidden = new Set(['greenY', 'redY', 'closeAbove', 'closeBelow', 'volumeSqrt', 'cumulative_volume']);
                  if (hidden.has(name)) return [null, null];
                  // Volume: reverse sqrt transform to show real share count
                  if (name === 'Volume') {
                    if (effectiveRange === '1D') {
                      const realVol = Math.round(value * value);
                      return [new Intl.NumberFormat('en-US', { notation: 'compact' }).format(realVol), 'Volume'];
                    } else {
                      return [new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value), 'Total Vol'];
                    }
                  }
                  if (name === 'Price' || name === '') return [`$${Number(value).toFixed(2)}`, 'Price'];
                  if (typeof value === 'number') return [`$${value.toFixed(2)}`, name];
                  return [value, name];
                }}
              />

              {/* Volume Bars — Light/Dark Blue based on theme */}
              {showVolume && (
                <Bar
                  yAxisId="volume"
                  dataKey={effectiveRange === '1D' ? 'volumeSqrt' : 'total_volume'}
                  name="Volume"
                  // Standardize to a vibrant Blue for all tickers, matching Apple's best look
                  fill="#3b82f6"
                  fillOpacity={0.4}
                  opacity={1}
                  barSize={effectiveRange === '1D' ? 2 : undefined}
                  radius={[1, 1, 0, 0]}
                  isAnimationActive={false}
                />
              )}

              {/* Reference Line for 1D View - always grey */}
              {effectiveRange === '1D' && referencePrice && (
                <ReferenceLine
                  yAxisId="left"
                  y={referencePrice}
                  stroke="#94a3b8"
                  strokeDasharray="8 4"
                  strokeWidth={2}
                  strokeOpacity={0.8}
                  label={{
                    value: `Prev Close: $${referencePrice.toFixed(2)}`,
                    position: 'insideTopRight',
                    fill: '#94a3b8',
                    fontSize: 11,
                    fontWeight: 'bold',
                  }}
                />
              )}

              {/* 1D: ocean blue fill above prev close, coral fill below - matched to split line */}
              {effectiveRange === '1D' && referencePrice && chartData.length > 0 && (
                <>
                  <Area
                    yAxisId="left" type="linear" dataKey="greenY"
                    stroke="none" fill="#2274CD" fillOpacity={0.14}
                    baseValue={referencePrice} isAnimationActive={false}
                    connectNulls legendType="none"
                  />
                  <Area
                    yAxisId="left" type="linear" dataKey="redY"
                    stroke="none" fill="#F96144" fillOpacity={0.14}
                    baseValue={referencePrice} isAnimationActive={false}
                    connectNulls legendType="none"
                  />
                </>
              )}

              {/* 1D price line: TWO separate series that meet exactly at crossover — ocean blue / coral */}
              {effectiveRange === '1D' && referencePrice ? (
                <>
                  <Line
                    yAxisId="left" type="linear" dataKey="closeAbove"
                    name="Price" stroke="#2274CD" strokeWidth={2.5}
                    dot={renderLiveDot} activeDot={{ r: 4, strokeWidth: 0 }}
                    connectNulls={false} isAnimationActive={false}
                  />
                  <Line
                    yAxisId="left" type="linear" dataKey="closeBelow"
                    name="" stroke="#F96144" strokeWidth={2.5}
                    dot={renderLiveDot} activeDot={{ r: 4, strokeWidth: 0 }}
                    connectNulls={false} isAnimationActive={false}
                    legendType="none"
                  />
                </>
              ) : (
                <Area
                  yAxisId="left" type="linear" dataKey="close" name="Price"
                  stroke={isGaining === true ? '#2274CD' : isGaining === false ? '#F96144' : '#2274CD'}
                  fill={isGaining === true ? 'url(#colorPriceGreen)' : isGaining === false ? 'url(#colorPriceRed)' : 'url(#colorPrice)'}
                  fillOpacity={1} strokeWidth={2.5} dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                />
              )}

              {/* SMA 20 / SMA 50 + Bollinger Bands — all toggled together via the BB button */}
              {effectiveRange !== '1D' && showBB && (
                <>
                  {/* SMA lines */}
                  <Line yAxisId="left" type="linear" dataKey="ma_20" name="SMA 20" stroke="#fbbf24" strokeWidth={1.5} dot={false} opacity={0.9} />
                  <Line yAxisId="left" type="linear" dataKey="ma_50" name="SMA 50" stroke="#f87171" strokeWidth={1.5} dot={false} opacity={0.9} />
                  {/* Bollinger Bands */}
                  <Line yAxisId="left" type="linear" dataKey="bb_upper" name="BB Upper" stroke="#a855f7" strokeWidth={1} dot={false} strokeDasharray="3 3" opacity={0.6} />
                  <Line yAxisId="left" type="linear" dataKey="bb_lower" name="BB Lower" stroke="#a855f7" strokeWidth={1} dot={false} strokeDasharray="3 3" opacity={0.6} />
                  <Line yAxisId="left" type="linear" dataKey="bb_middle" name="BB Middle" stroke="#c084fc" strokeWidth={1} dot={false} strokeDasharray="5 5" opacity={0.3} />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* MACD Chart (Synced) */}
        {showMACD && (
          <div className="h-[150px] animate-in fade-in slide-in-from-top-4 duration-300">
            <ResponsiveContainer width="100%" height={150}>
              <ComposedChart data={points} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} syncId="priceChart">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.1} />
                <XAxis
                  dataKey={effectiveRange === '1D' ? 'timestamp' : 'trade_date'}
                  type={effectiveRange === '1D' ? 'number' : 'category'}
                  domain={timeDomain}
                  allowDataOverflow={true}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={xTickFormatter}
                  minTickGap={effectiveRange === '1D' ? 60 : 30}
                />
                <YAxis domain={['auto', 'auto']} fontSize={10} width={40} tickFormatter={(val) => val.toFixed(1)} stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '8px', padding: '8px' }}
                  itemStyle={{ fontSize: '11px', color: '#e2e8f0' }}
                  labelStyle={{ display: 'none' }}
                  formatter={(value: any, name: any) => [value.toFixed(3), name]}
                />

                {/* MACD Histogram */}
                <Bar dataKey="macd_histogram" name="Histogram" radius={[2, 2, 0, 0]}>
                  {points.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.macd_histogram > 0 ? '#22c55e' : '#ef4444'} opacity={0.6} />
                  ))}
                </Bar>

                {/* MACD Lines */}
                <Line type="monotone" dataKey="macd_line" name="MACD" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="macd_signal" name="Signal" stroke="#f97316" strokeWidth={1.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {!isEmbedded && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
              <p className="text-[10px] text-gray-500 font-mono uppercase">
                {isLive ? 'Live Stream Active' : 'Delayed Data'}
              </p>
              {isLive && latency > 0 && (
                <span className="text-[10px] text-blue-500/60 font-mono ml-2">
                  {(latency / 1000).toFixed(1)}s LAG
                </span>
              )}
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-600 font-mono">
              Updated: {isLive ? 'Just now' : 'Today'}
            </p>
          </div>
          <div className="mt-8 border-t border-blue-500/10 pt-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <FundamentalsCards ticker={ticker} />
          </div>
        </>
      )}
    </div>
  );
};