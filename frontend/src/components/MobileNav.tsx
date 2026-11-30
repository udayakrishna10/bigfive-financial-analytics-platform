
import {
    LayoutDashboard,
    BarChart3,
    Sparkles,
    Newspaper,
    Bitcoin,
    TrendingUp,
    Activity,
    Server
} from 'lucide-react';

interface MobileNavProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export const MobileNav = ({ activeTab, setActiveTab }: MobileNavProps) => {
    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dash' },
        { id: 'analytics', icon: BarChart3, label: 'Chart' },
        { id: 'economic', icon: TrendingUp, label: 'Econ' },
        { id: 'insights', icon: Sparkles, label: 'AI' },
        { id: 'news', icon: Newspaper, label: 'News' },
        { id: 'crypto', icon: Bitcoin, label: 'Crypto' },
        { id: 'architecture', icon: Activity, label: 'Arch' },
        { id: 'health', icon: Server, label: 'Health' },
    ];

    return (
        <div className="md:hidden fixed bottom-11 left-6 right-6 h-16 bg-cream-50/90 dark:bg-ocean-900/90 backdrop-blur-xl border border-cream-300 dark:border-ocean-700/60 rounded-full flex items-center justify-between px-6 shadow-2xl shadow-ocean-950/20 z-50">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-coral-600 dark:text-coral-400 -translate-y-1' : 'text-ocean-800/60 dark:text-cream-300/60 hover:text-ocean-950 dark:hover:text-cream-100'
                            }`}
                    >
                        <div className={`p-1.5 rounded-full transition-all ${isActive ? 'bg-coral-500/15 ring-1 ring-coral-500/30' : ''}`}>
                            <Icon size={20} className={isActive ? "fill-current" : ""} />
                        </div>
                    </button>
                );
            })}
        </div>
    );
};
