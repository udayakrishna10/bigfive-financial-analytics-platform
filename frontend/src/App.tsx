import { useState } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { MobileNav } from './components/MobileNav';
import { Dashboard } from './components/Dashboard';
import { TickerTerminal } from './components/TickerTerminal';
import { AIChat } from './components/AIChat.tsx';
import { SentimentFeed } from './components/SentimentFeed';
import { CryptoNews } from './components/CryptoNews';
import { HealthView } from './components/HealthView';
import { ArchitectureView } from './components/ArchitectureView';
import { EconomicIndicators } from './components/EconomicIndicators';
import { AICouncil } from './components/AICouncil';
import { ThemeToggle } from './components/ThemeToggle';
import { Toaster } from 'sonner';


import { RealtimeProvider } from './hooks/RealtimeContext';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTicker, setSelectedTicker] = useState('AAPL');

  const handleTickerSelect = (ticker: string) => {
    setSelectedTicker(ticker);
    setActiveTab('analytics');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onTickerSelect={handleTickerSelect} />;
      case 'analytics': return <TickerTerminal ticker={selectedTicker} onTickerChange={setSelectedTicker} />;
      case 'insights': return <AIChat />;
      case 'council': return <AICouncil />;
      case 'news': return <SentimentFeed />;
      case 'crypto': return <CryptoNews />;
      case 'economic': return <EconomicIndicators />;
      case 'architecture': return <ArchitectureView />;
      case 'health': return <HealthView />;
      default: return <Dashboard onTickerSelect={handleTickerSelect} />;
    }
  };

  return (
    <RealtimeProvider>
      <div className="min-h-screen bg-cream-100 dark:bg-ocean-950 text-ocean-950 dark:text-cream-100 flex overflow-hidden relative">
        {/* Sonner for stylish toast notifications */}
        <Toaster position="top-right" theme="dark" />

        {/* Ambient Blue & Coral Touch Background Glows */}
        <div className="pointer-events-none fixed -top-32 -left-32 w-96 h-96 rounded-full bg-ocean-500/10 dark:bg-ocean-400/10 blur-3xl z-0" />
        <div className="pointer-events-none fixed top-1/4 -right-32 w-80 h-80 rounded-full bg-coral-500/10 dark:bg-coral-500/10 blur-3xl z-0" />

        {/* Desktop Navigation */}
        <div className="hidden md:flex z-30">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>

        <main className="flex-1 flex flex-col min-w-0 relative bg-gradient-to-br from-cream-50 via-cream-100 to-cream-200/70 dark:from-ocean-950 dark:via-ocean-900/90 dark:to-ocean-950">
          {/* Header - Blue, Cream & Coral Touch */}
          <header className="h-14 border-b border-cream-300/80 dark:border-ocean-800/60 bg-cream-50/85 dark:bg-ocean-900/60 backdrop-blur-2xl flex items-center justify-between px-4 md:px-6 z-20 shadow-sm shadow-ocean-900/5 sticky top-0">
            {/* Subtle Header Tagline on Desktop */}
            <div className="hidden md:flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-coral-500 shadow-sm shadow-coral-500/50" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-ocean-800/70 dark:text-cream-200/70">
                Institutional Market Intelligence
              </span>
            </div>

            {/* Mobile Center Branding */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 md:hidden">
              <h1 className="font-black tracking-tighter text-2xl bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">
                BigFive
              </h1>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <ThemeToggle />
              <div className="flex items-center gap-2.5 px-3.5 py-1.5 bg-cream-100 dark:bg-ocean-900/90 rounded-2xl border border-cream-300 dark:border-ocean-700/70 text-[10px] font-mono font-bold text-ocean-800 dark:text-cream-100 shadow-sm">
                <span className="w-2 h-2 bg-coral-500 rounded-full animate-pulse shadow-sm shadow-coral-500/60" />
                <span className="tracking-wider">APP LIVE</span>
              </div>
            </div>
          </header>

          {/* Scrollable Content Area */}
          <div className={`flex-1 p-4 pb-32 md:p-5 md:pb-16 overflow-y-auto custom-scrollbar ${
            activeTab === 'dashboard' ? 'lg:overflow-hidden lg:h-[calc(100vh-164px)] lg:pb-12' : ''
          }`}>
            <div className={`max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500 ${
              activeTab === 'dashboard' ? 'lg:h-full lg:flex lg:flex-col' : ''
            }`}>
              {renderContent()}
            </div>
          </div>

          {/* Mobile Navigation */}
          <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
        </main>

        {/* Global Fixed Footer - Blue, Cream & Coral Touch */}
        <footer className="fixed bottom-0 w-full py-2.5 bg-cream-50/95 dark:bg-ocean-950/95 backdrop-blur-3xl border-t border-cream-300/80 dark:border-ocean-800/60 flex items-center justify-center shrink-0 z-50">
          <div className="w-full max-w-7xl px-4 flex items-center justify-center gap-4 sm:gap-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-ocean-500/30 to-coral-500/50" />
            <p className="text-[8.5px] sm:text-[10px] text-ocean-800/70 dark:text-cream-300/70 font-bold uppercase tracking-[0.2em] sm:tracking-[0.5em] flex items-center gap-1.5 sm:gap-3 whitespace-nowrap">
              Designed & Built by
              <a href="https://www.linkedin.com/in/udayakrishnakaranam10" target="_blank" rel="noreferrer" className="bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-200 dark:to-coral-400 bg-clip-text text-transparent font-black transition-all hover:scale-105 cursor-pointer">
                Udaya Krishna Karanam
              </a>
            </p>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent via-ocean-500/30 to-coral-500/50" />
          </div>
        </footer>
      </div>
    </RealtimeProvider>
  );
}