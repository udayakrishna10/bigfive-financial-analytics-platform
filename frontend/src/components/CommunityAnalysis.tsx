import { useState } from 'react';
import { Sparkles, MessageSquare, ThumbsUp, Share2, Award, ChevronDown } from 'lucide-react';
import { AICouncil } from './AICouncil';

interface CommunityAnalysisProps {
    ticker: string;
}

// Temporary hardcoded mockup data based on the user's Yahoo Finance text dump.
const MOCK_CURRENT_POSTS = [
    {
        id: 1,
        author: "Accrued Interest Substack",
        handle: "@accrued_interest",
        avatar: "https://api.dicebear.com/7.x/shapes/svg?seed=accrued",
        date: "Feb 24",
        title: "The Facts vs. The Noise: Netflix & WBD 📺⚖️",
        content: `The headlines are buzzing with President Trump's recent social media demands for Netflix to fire board member Susan Rice, even threatening "consequences" for the company's pending $83 billion acquisition of Warner Bros. Discovery.\n\nBut here is the reality check: Netflix co-CEO Ted Sarandos is rightly reminding the market that this is a business deal, not a political one.\n\nKey takeaways from Sarandos's recent response:\n1. Regulatory Reality: Whether or not the WBD deal gets done isn't up to the President's social media feed; the process is run by the Department of Justice (DOJ) and international regulators.\n2. Vertical vs. Horizontal: Sarandos is framing this as a "vertical merger" rather than the "horizontal" consolidation seen in rival bids.\n\n**My Take:** I remain bullish on Netflix. 🚀 Ignore the noise. The fundamental growth story and the strategic logic of acquiring WBD's "keys to the kingdom" remain intact.`,
        likes: "24M",
        comments: 1,
        isVerified: true
    },
    {
        id: 2,
        author: "Eric Soda",
        handle: "@spilledcoffee",
        avatar: "https://api.dicebear.com/7.x/shapes/svg?seed=ericsoda",
        date: "Feb 2",
        title: "The Netflix Identity Crisis: Is the 36% Off Sale a Bargain or a Warning?",
        content: `You've been asking. A lot.\n"Why haven't you bought Netflix yet?"\n"It's down 36% from the high. Isn't this the dip?"\n\nFair questions. NFLX is sitting around $85 today. The company just beat earnings, crossed 325 million subscribers, and is growing revenue at 16%. On paper, every fundamental metric is screaming buy. The business has never been stronger. Revenue growth: 14.4% CAGR.\n\nSo why is the stock trading like it's 2022 all over again? That's the question. And here's the thing: I'm not buying. Not yet.\n\n**1. The Warner Bros. Anchor**\nNetflix announced its $72 billion acquisition of Warner Bros. Discovery. Since then? The stock is heavily depressed. Because the market hates this deal. This is Netflix's biggest bet ever, and it completely abandons their "builders, not buyers" philosophy that made them successful in the first place.\n\n**2. The YouTube Threat**\nWhile Netflix has been stuck at 94-96 billion hours for the past two years, YouTube has been quietly eating everyone’s lunch. In the U.S., YouTube now commands a larger share of TV viewing time than Netflix in many demographics.\n\n**The Bottom Line**\nNetflix is a great company trading at a confusing time. Is this the dip to buy? Not yet. Under $80, I'd start nibbling. Under $75, I'd get aggressive. But right now? I'm sitting on the sidelines.`,
        likes: "22M",
        comments: 27,
        isVerified: true
    }
];

export function CommunityAnalysis({ ticker }: CommunityAnalysisProps) {
    const [posts] = useState(MOCK_CURRENT_POSTS);
    const [showAI, setShowAI] = useState(false);

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-black text-ocean-950 dark:text-cream-50 tracking-tight">Featured Community Analysis</h2>

                <button
                    onClick={() => setShowAI(!showAI)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-ocean-600 to-coral-500 hover:from-ocean-700 hover:to-coral-600 text-cream-50 rounded-xl font-bold text-sm shadow-md shadow-coral-500/15 transition-all scale-100 hover:scale-[1.02] active:scale-95"
                >
                    <Sparkles size={16} />
                    {showAI ? 'Close AI Council Analyst' : 'Generate AI Council Thesis'}
                </button>
            </div>

            {/* Injected AI Council Thesis Generator */}
            {showAI && (
                <div className="bg-gradient-to-br from-ocean-500/10 via-coral-500/5 to-transparent border border-ocean-500/20 rounded-2xl overflow-hidden mb-4 animate-in fade-in slide-in-from-top-4 duration-500 shadow-inner">
                    <div className="p-4 bg-ocean-500/10 border-b border-ocean-500/10 flex items-center gap-3">
                        <div className="p-2 bg-coral-500/20 rounded-lg text-coral-600 dark:text-coral-400">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-ocean-950 dark:text-cream-100">Institutional AI Analyst</h3>
                            <p className="text-xs text-ocean-700/80 dark:text-cream-300/80 font-medium">Auto-generating thesis based on Live Technicals...</p>
                        </div>
                    </div>

                    {/* Re-use the existing incredibly advanced AICouncil logic */}
                    <div className="p-6">
                        <AICouncil />
                    </div>
                </div>
            )}

            {/* Scrollable Feed of Substack-style Posts */}
            <div className="flex flex-col gap-8 pb-12">
                {posts.map((post) => (
                    <div key={post.id} className="bg-cream-50/95 dark:bg-ocean-900/50 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm p-6 sm:p-8 flex flex-col gap-4">

                        {/* Author Header */}
                        <div className="flex items-center gap-4 border-b border-cream-200 dark:border-ocean-800/60 pb-4">
                            <img src={post.avatar} alt="Author avatar" className="w-12 h-12 rounded-full border border-cream-300 dark:border-ocean-700 bg-cream-100 dark:bg-ocean-800" />
                            <div className="flex flex-col">
                                <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-ocean-950 dark:text-cream-50">{post.author}</span>
                                    {post.isVerified && <Award size={14} className="text-coral-500" />}
                                </div>
                                <div className="flex items-center gap-2 text-xs font-medium text-ocean-700/70 dark:text-cream-300/70">
                                    <span>{post.handle}</span>
                                    <span>•</span>
                                    <span>{post.date}</span>
                                </div>
                            </div>
                        </div>

                        {/* Text Content */}
                        <div className="flex flex-col gap-3 mt-2">
                            <h3 className="text-xl font-bold text-ocean-950 dark:text-cream-50 tracking-tight">{post.title.replace("Netflix", ticker).replace("NFLX", ticker)}</h3>

                            <div className="text-sm sm:text-base text-ocean-900/90 dark:text-cream-200 leading-relaxed space-y-4">
                                {post.content.split('\n\n').map((paragraph, i) => (
                                    <p key={i}>{paragraph}</p>
                                ))}
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-cream-200 dark:border-ocean-800/60">
                            <button className="flex items-center gap-2 text-ocean-700/70 dark:text-cream-300/70 hover:text-ocean-600 dark:hover:text-ocean-300 transition-colors font-semibold text-sm">
                                <MessageSquare size={16} />
                                {post.comments} Comment{post.comments !== 1 && 's'}
                            </button>
                            <button className="flex items-center gap-2 text-ocean-700/70 dark:text-cream-300/70 hover:text-coral-600 dark:hover:text-coral-400 transition-colors font-semibold text-sm">
                                <ThumbsUp size={16} />
                                {post.likes}
                            </button>
                            <button className="flex items-center gap-2 text-ocean-700/70 dark:text-cream-300/70 hover:text-ocean-600 dark:hover:text-coral-400 transition-colors font-semibold text-sm ml-auto">
                                <Share2 size={16} />
                                Share
                            </button>
                        </div>
                    </div>
                ))}

                <button className="w-full py-4 rounded-xl border border-cream-300 dark:border-ocean-700 bg-cream-100 dark:bg-ocean-800/50 text-ocean-800 dark:text-cream-200 font-bold hover:bg-cream-200 dark:hover:bg-ocean-800 hover:border-coral-400/50 transition-all flex items-center justify-center gap-2 mt-4 shadow-sm">
                    View More Analysis <ChevronDown size={18} className="text-coral-500" />
                </button>
            </div>
        </div>
    );
}
