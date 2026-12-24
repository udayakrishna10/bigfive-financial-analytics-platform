
import { CheckCircle2, XCircle, ArrowRight, Cloud, Database, DollarSign, Wrench, Shield, Sparkles, Activity, ChevronDown } from 'lucide-react';

export const ArchitectureView = () => {
    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-4">

            {/* Header */}
            <div className="relative overflow-hidden bg-cream-50 dark:bg-ocean-900 p-6 pb-12 rounded-3xl border border-cream-300 dark:border-ocean-800/70 shadow-xl shadow-ocean-900/5">
                <div className="relative z-10">
                    <h2 className="text-3xl font-black text-ocean-800 dark:text-cream-50 mb-3">
                        Evolution of Architecture
                    </h2>
                    <p className="text-ocean-900/85 dark:text-cream-200 max-w-3xl text-base leading-relaxed">
                        The platform evolved from expensive Kubernetes infrastructure (Phase 1) to cost-efficient serverless architecture (Phase 2), and now includes AI-powered market analysis across stocks, crypto, and economic data (Phase 3).
                    </p>
                </div>

                {/* Scroll Indicator - Absolute Bottom Center */}
                <div className="absolute bottom-3 left-0 right-0 flex justify-center items-center gap-2 text-coral-600 dark:text-coral-400 text-[10px] font-bold uppercase tracking-widest animate-pulse z-20">
                    <ChevronDown size={14} className="animate-bounce" />
                    Scroll for Details
                </div>
            </div>

            {/* Comparison Table */}
            <div className="overflow-hidden rounded-3xl border border-cream-300 dark:border-ocean-800/70 shadow-2xl bg-cream-50/95 dark:bg-ocean-900/60 backdrop-blur-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-white/10 bg-cream-100 dark:bg-ocean-900">
                                <th className="p-3 text-gray-700 dark:text-slate-300 font-bold text-sm uppercase tracking-wider pl-4">Feature</th>
                                <th className="p-3 text-red-700 dark:text-red-300 font-bold text-sm uppercase tracking-wider">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <XCircle size={16} /> Phase 1: Heavy Enterprise
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-full font-semibold inline-block w-fit">DEPRECATED</span>
                                    </div>
                                </th>
                                <th className="p-3 text-emerald-700 dark:text-emerald-300 font-bold text-sm uppercase tracking-wider">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 size={16} /> Phase 2: Serverless
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full font-semibold inline-block w-fit">ACTIVE (CORE)</span>
                                    </div>
                                </th>
                                <th className="p-3 text-blue-700 dark:text-blue-300 font-bold text-sm uppercase tracking-wider">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <Sparkles size={16} /> Phase 3: Intelligence
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full font-semibold inline-block w-fit">LIVE (ENHANCED)</span>
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm">
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <Cloud size={20} className="text-blue-500/70 group-hover:text-blue-500 transition-colors" />
                                    Compute
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">GKE Autopilot (Always-On)</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    Cloud Run Jobs (Scale-to-Zero)
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Serverless + GenAI Analysis
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <Wrench size={20} className="text-purple-500/70 group-hover:text-purple-500 transition-colors" />
                                    Orchestration
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">Apache Airflow (Cloud Composer)</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    Native Cloud Scheduler
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Multi-Asset Scheduled Orchestration
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <Database size={20} className="text-yellow-500/70 group-hover:text-yellow-500 transition-colors" />
                                    Data Strategy
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">Monolithic BigQuery Storage</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    BigQuery + GCS "Intelligence Sink"
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Multi-Asset Integration (Stocks/Crypto/Macro)
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <DollarSign size={20} className="text-red-500/70 group-hover:text-red-500 transition-colors" />
                                    Operational Cost
                                </td>
                                <td className="p-3 text-red-700 dark:text-red-300 font-semibold bg-red-500/5 dark:bg-red-900/10">High (~$70/month idle fees)</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    ~$10/month (approx 85% reduction)
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Usage-Based Costing
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <ArrowRight size={20} className="text-cyan-500/70 group-hover:text-cyan-500 transition-colors" />
                                    CI/CD Pipeline
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">Manual / Cloud Build</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    GitHub Actions (Automated)
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Pull Request + Automated Deploy
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <Wrench size={20} className="text-orange-500/70 group-hover:text-orange-500 transition-colors" />
                                    Maintenance
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">Cluster & Node Management</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    Zero-Ops (Managed Serverless)
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Automated Data Quality Logic
                                </td>
                            </tr>
                            <tr className="hover:bg-blue-50/50 dark:hover:bg-white/5 transition-all duration-200 group">
                                <td className="p-3 pl-4 text-gray-900 dark:text-slate-200 font-semibold flex items-center gap-3">
                                    <ArrowRight size={20} className="text-indigo-500/70 group-hover:text-indigo-500 transition-colors" />
                                    Best Use Case
                                </td>
                                <td className="p-3 text-gray-600 dark:text-slate-400 bg-red-500/5 dark:bg-red-900/10">Continuous Streaming / High Traffic</td>
                                <td className="p-3 text-emerald-700 dark:text-emerald-200 font-medium bg-emerald-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    Daily Post-Market Batch Processing
                                </td>
                                <td className="p-3 text-blue-700 dark:text-blue-200 font-bold bg-blue-500/5 relative">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                                    Automated Insights
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Impact Metrics (Moved & Resized) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="relative overflow-hidden bg-ocean-700 p-3 rounded-2xl shadow-lg shadow-ocean-600/20 hover:shadow-ocean-600/30 transition-all duration-300 group">
                    <div className="relative flex items-center gap-3">
                        <div className="flex-1 text-center">
                            <h4 className="text-cream-100 font-bold uppercase tracking-widest text-[10px] mb-0.5">Impact Metric</h4>
                            <h3 className="text-lg font-black text-cream-50 tracking-tight mb-0.5">Approx 85% Cost Reduction</h3>
                            <p className="text-[10px] text-cream-200 leading-tight">From $70/mo (GKE) to ~$10/mo (Cloud Run).</p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-md">
                            <DollarSign size={16} className="text-cream-50" />
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden bg-coral-600 p-3 rounded-2xl shadow-lg shadow-coral-500/20 hover:shadow-coral-500/30 transition-all duration-300 group">
                    <div className="relative flex items-center gap-3">
                        <div className="flex-1 text-center">
                            <h4 className="text-cream-100 font-bold uppercase tracking-widest text-[10px] mb-0.5">System Strategy</h4>
                            <h3 className="text-lg font-black text-cream-50 tracking-tight mb-0.5">Zero-Ops Managed</h3>
                            <p className="text-[10px] text-cream-100 leading-tight">Fully automated, decoupled serverless.</p>
                        </div>
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-md">
                            <Activity size={16} className="text-cream-50" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Architecture Visualization */}
            <div className="relative overflow-hidden bg-cream-50 dark:bg-ocean-900 border border-cream-300 dark:border-ocean-800/70 p-6 rounded-3xl shadow-2xl shadow-ocean-900/5">
                <div className="relative">
                    <div className="mb-6">
                        <h2 className="text-3xl font-black text-ocean-800 dark:text-cream-50 mb-2">Data Architecture</h2>
                        <p className="text-ocean-800/80 dark:text-cream-300/80 text-base">End-to-End Pipeline Visualization</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                        {/* Step 1: Market Data */}
                        <div className="flex flex-col items-center group text-center w-full">
                            <h3 className="text-lg font-black text-blue-600 dark:text-blue-400 mb-3 whitespace-nowrap">Market Data</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 mb-3 font-medium whitespace-nowrap">yFinance + FRED + CoinGecko</p>
                            <div className="px-2 py-1.5 bg-blue-600 rounded-xl text-[10px] text-white font-mono font-bold shadow-lg shadow-blue-500/30 whitespace-nowrap">OHLCV + MACRO + CRYPTO</div>
                        </div>

                        {/* Step 2: News Data */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-pink-600 dark:text-pink-400 mb-3 text-center">News Data</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">NewsAPI.org</p>
                            <div className="px-3 py-1.5 bg-pink-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-pink-500/30">SENTIMENT</div>
                        </div>

                        {/* Step 3: Orchestration */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-sky-600 dark:text-sky-400 mb-3 text-center">Orchestration</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">Cloud Run Jobs</p>
                            <div className="px-3 py-1.5 bg-sky-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-sky-500/30">DAILY_ETL</div>
                        </div>

                        {/* Step 4: BigQuery */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-yellow-600 dark:text-yellow-400 mb-3 text-center">BigQuery</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">Data Warehouse</p>
                            <div className="flex gap-2">
                                <span className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-[10px] font-bold shadow-md">Bz</span>
                                <span className="px-3 py-1.5 bg-gray-500 text-white rounded-lg text-[10px] font-bold shadow-md">Ag</span>
                                <span className="px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-[10px] font-bold shadow-md">Au</span>
                            </div>
                        </div>

                        {/* Step 5: Infrastructure */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-indigo-600 dark:text-indigo-400 mb-3 text-center">Infrastructure</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">Google Cloud Run</p>
                            <div className="px-3 py-1.5 bg-indigo-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-indigo-500/30">SERVERLESS</div>
                        </div>

                        {/* Step 6: AI Analysis */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-emerald-600 dark:text-emerald-400 mb-3 text-center">AI Analysis</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">OpenAI GPT-4</p>
                            <div className="px-3 py-1.5 bg-emerald-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-emerald-500/30">REASONING</div>
                        </div>

                        {/* Step 7: CI/CD */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-orange-600 dark:text-orange-400 mb-3 text-center">CI/CD</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">GitHub Actions</p>
                            <div className="px-3 py-1.5 bg-orange-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-orange-500/30">DEPLOY</div>
                        </div>

                        {/* Step 8: Frontend */}
                        <div className="flex flex-col items-center group">
                            <h3 className="text-lg font-black text-purple-600 dark:text-purple-400 mb-3 text-center">Frontend</h3>
                            <p className="text-xs text-gray-700 dark:text-slate-300 text-center mb-3 font-medium">React/Vite</p>
                            <div className="px-3 py-1.5 bg-purple-600 rounded-xl text-[10px] text-white font-mono font-bold text-center shadow-lg shadow-purple-500/30">UI/UX</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Security & Governance */}
            <div className="bg-cream-50 dark:bg-ocean-900 p-6 rounded-3xl border border-emerald-200 dark:border-emerald-900/30 shadow-xl shadow-emerald-500/5">
                <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-3">
                    <Shield className="text-emerald-500" size={24} />
                    Security & Governance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/30 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mb-3" />
                        <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
                            <span className="text-gray-900 dark:text-white font-bold block mb-2">Encrypted Secret Handling</span>
                            Sensitive credentials are encrypted at rest and injected into the runtime environment via secured pipelines, ensuring zero code exposure.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/30 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mb-3" />
                        <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
                            <span className="text-gray-900 dark:text-white font-bold block mb-2">Identity-Based Access</span>
                            All services operate under strict "Least Privilege" identities with access limited to necessary data storage and processing scopes.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/30 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 mb-3" />
                        <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed">
                            <span className="text-gray-900 dark:text-white font-bold block mb-2">Retention & Compliance</span>
                            Automated snapshots of platform activity and analysis are persisted in immutable storage for historical auditing and data integrity.
                        </p>
                    </div>
                </div>
            </div>

            {/* Engineering Lifecycle */}
            <div className="bg-cream-50 dark:bg-ocean-900 p-6 rounded-3xl border border-purple-200 dark:border-purple-900/30 shadow-xl shadow-purple-500/5">
                <h3 className="text-2xl font-black text-purple-600 dark:text-purple-400 mb-4 flex items-center gap-3">
                    <Wrench size={24} className="text-purple-500" />
                    Engineering Lifecycle & CI/CD
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800/50 p-5 rounded-2xl border border-purple-200 dark:border-purple-900/30 shadow-sm hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300">
                        <div className="w-12 h-12 rounded-xl bg-purple-600 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30">
                            <span className="text-lg font-black text-white">1</span>
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-base mb-3">Automated Verification</h4>
                        <p className="text-sm text-gray-700 dark:text-slate-400 leading-relaxed">
                            Every Pull Request triggers a GitHub Action that runs linting, type checks, and build verification to ensure code integrity before merging.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-slate-800/50 p-5 rounded-2xl border border-blue-200 dark:border-blue-900/30 shadow-sm hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300">
                        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30">
                            <span className="text-lg font-black text-white">2</span>
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-base mb-3">Dockerized Deployment</h4>
                        <p className="text-sm text-gray-700 dark:text-slate-400 leading-relaxed">
                            Verified code is packaged into immutable Docker containers, pushed to Google Artifact Registry, and deployed to Cloud Run with zero-downtime.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-slate-800/50 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/30 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
                        <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/30">
                            <span className="text-lg font-black text-white">3</span>
                        </div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-base mb-3">Post-Deploy Audits</h4>
                        <p className="text-sm text-gray-700 dark:text-slate-400 leading-relaxed">
                            Automated health checks and latency monitoring ensure the API and ETL jobs are performing within optimized serverless thresholds.
                        </p>
                    </div>
                </div>
            </div>


        </div>
    );
};
export default ArchitectureView;
