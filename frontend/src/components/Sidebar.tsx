import { useState } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Sparkles,
  Newspaper,
  Bitcoin,
  Activity,
  Server,
  TrendingUp,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';


interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onClose?: () => void;
}

export const Sidebar = ({ activeTab, setActiveTab, onClose }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'economic', label: 'Economic Data', icon: TrendingUp },
    { id: 'insights', label: 'AI Assistant', icon: Sparkles },
    { id: 'news', label: 'Stock News', icon: Newspaper },
    { id: 'crypto', label: 'Crypto News', icon: Bitcoin },
    { id: 'architecture', label: 'Architecture', icon: Activity },
    { id: 'health', label: 'System Health', icon: Server },
  ];

  return (
    <aside className={`transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} border-r border-cream-300/80 dark:border-ocean-800/70 bg-cream-50/95 dark:bg-ocean-950/95 backdrop-blur-xl flex flex-col z-30 pb-14 relative shadow-sm`}>
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 bg-cream-50 dark:bg-ocean-900 border border-cream-300 dark:border-ocean-700 rounded-full p-1 text-ocean-700 dark:text-cream-200 hover:text-coral-500 dark:hover:text-coral-400 hover:border-coral-400 z-50 shadow-sm hover:shadow-md transition-all hidden md:flex"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <div className={`px-4 py-6 mb-4 flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'}`}>
        <div className="w-2.5 h-7 rounded-full bg-gradient-to-b from-ocean-600 to-coral-500 flex-shrink-0" />
        <h1 className={`font-black tracking-tighter bg-gradient-to-r from-ocean-900 via-ocean-700 to-coral-600 dark:from-cream-50 dark:via-ocean-200 dark:to-coral-400 bg-clip-text text-transparent transition-all ${isCollapsed ? 'text-xs' : 'text-3xl'}`}>
          BigFive
        </h1>
      </div>

      <nav className={`flex-1 px-4 space-y-1.5 ${isCollapsed ? 'px-2' : ''}`}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onClose) onClose();
              }}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-4'} py-3 rounded-2xl transition-all duration-200 group relative ${isActive
                ? 'bg-gradient-to-r from-ocean-600 to-ocean-700 dark:from-ocean-700 dark:to-ocean-800 text-cream-50 shadow-md shadow-ocean-600/20 border border-ocean-500/30'
                : 'text-ocean-800/75 dark:text-cream-200/70 hover:text-ocean-950 dark:hover:text-cream-50 hover:bg-cream-200/70 dark:hover:bg-ocean-900/60'
                }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={20} className={`flex-shrink-0 transition-colors ${isActive ? 'text-coral-300' : 'text-ocean-600/70 dark:text-ocean-300/70 group-hover:text-coral-500 dark:group-hover:text-coral-400'}`} />
              {!isCollapsed && <span className="font-semibold text-sm whitespace-normal text-left leading-tight">{item.label}</span>}
              {isActive && !isCollapsed && (
                <div className="ml-auto w-2 h-2 rounded-full bg-coral-400 shadow-sm shadow-coral-500/80" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-cream-300/80 dark:border-ocean-800/70">
        <div className={`bg-cream-100 dark:bg-ocean-900/60 rounded-2xl border border-cream-300 dark:border-ocean-800 ${isCollapsed ? 'p-3 flex justify-center items-center' : 'p-4'}`}>
          {!isCollapsed && <p className="text-[10px] font-bold text-ocean-700/70 dark:text-cream-300/60 uppercase tracking-widest mb-1">Infrastructure</p>}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-coral-500 animate-pulse flex-shrink-0" />
            {!isCollapsed && <span className="text-xs text-ocean-900 dark:text-cream-100 font-mono font-bold">SERVERLESS</span>}
          </div>
        </div>
      </div>
    </aside>
  );
};