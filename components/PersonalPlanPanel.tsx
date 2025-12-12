import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Target, Calendar, ChevronRight, Plus, Activity, Award, Brain, Zap, ShoppingCart, HeartPulse, Sparkles, ArrowRight } from 'lucide-react';
import { DailyMacros, UserGoal, ProgressDataPoint, BiometricLog, WeeklyPlanItem, Insight } from '../types';

interface PersonalPlanPanelProps {
  onClose: () => void;
  dailyStats: DailyMacros;
  userGoal: UserGoal;
  history: ProgressDataPoint[];
  biometrics: BiometricLog[];
  weeklyPlan: WeeklyPlanItem[];
  insights: Insight[];
  onUpdateWeight: (weight: number) => void;
}

const PersonalPlanPanel: React.FC<PersonalPlanPanelProps> = ({ 
  onClose, 
  dailyStats, 
  userGoal, 
  history,
  biometrics,
  weeklyPlan,
  insights,
  onUpdateWeight
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'biometrics' | 'schedule'>('overview');
  const [newWeight, setNewWeight] = useState('');
  const [orderingState, setOrderingState] = useState<'idle' | 'processing' | 'ordered'>('idle');

  // Prediction Logic Mock
  const currentHour = new Date().getHours();
  const nextMeal = currentHour < 11 ? 'Lunch' : currentHour < 17 ? 'Dinner' : 'Breakfast';
  const suggestion = nextMeal === 'Lunch' ? 'Quinoa Power Bowl' : nextMeal === 'Dinner' ? 'Grilled Lean Salmon' : 'Oats & Berries';

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWeight) {
        onUpdateWeight(parseFloat(newWeight));
        setNewWeight('');
    }
  };

  const handleSmartOrder = () => {
      setOrderingState('processing');
      setTimeout(() => setOrderingState('ordered'), 2000);
      setTimeout(() => setOrderingState('idle'), 5000);
  };

  // --- CHART RENDERING (FOOD MOOD GRAPH) ---
  const renderMoodGraph = () => {
    const width = 100; const height = 50;
    // Mocking correlation data derived from biometrics
    const energyPoints = biometrics.map((b, i) => `${(i/(biometrics.length-1))*100},${50 - (b.energy/10)*50}`).join(' ');
    const moodPoints = biometrics.map((b, i) => `${(i/(biometrics.length-1))*100},${50 - (b.mood/10)*50}`).join(' ');

    return (
        <div className="relative h-40 w-full overflow-visible mt-4">
           <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
               {/* Energy Line */}
               <polyline fill="none" stroke="#e23744" strokeWidth="2" points={energyPoints} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
               {/* Mood Line */}
               <polyline fill="none" stroke="#00ff9d" strokeWidth="2" points={moodPoints} strokeDasharray="4" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
           </svg>
           <div className="flex justify-between mt-2 text-[10px] text-gray-500 font-mono">
               <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
           </div>
           <div className="absolute top-0 right-0 flex gap-4">
               <div className="flex items-center gap-1 text-[10px] text-chef-primary"><div className="w-2 h-2 rounded-full bg-chef-primary"></div> Energy</div>
               <div className="flex items-center gap-1 text-[10px] text-chef-success"><div className="w-2 h-2 rounded-full bg-chef-success"></div> Mood</div>
           </div>
        </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-[60] flex justify-end backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0a0a0b] h-full border-l border-chef-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-chef-800 flex items-center justify-between bg-chef-800/30">
          <div className="flex flex-col">
              <h2 className="text-sm font-bold text-white tracking-widest flex items-center gap-2">
                  <Brain size={16} className="text-chef-accent" />
                  LIFE ARCHITECT
              </h2>
              <p className="text-[10px] text-chef-muted font-mono">Predictive Analysis Active</p>
          </div>
          <button onClick={onClose} className="text-chef-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-2 gap-2 border-b border-chef-800/50">
            {[
                { id: 'overview', label: 'HUB', icon: Zap },
                { id: 'biometrics', label: 'BIO-SYNC', icon: HeartPulse },
                { id: 'schedule', label: 'PLAN', icon: Calendar }
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                        activeTab === tab.id 
                        ? 'bg-chef-800 text-white border border-chef-700 shadow-sm' 
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                >
                    <tab.icon size={14} />
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
            
            {/* --- TAB: OVERVIEW (The Jarvis Hub) --- */}
            {activeTab === 'overview' && (
                <>
                    {/* Predictive Meal Card */}
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-chef-900 to-black border border-chef-800 p-5 group">
                        <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
                            <Sparkles size={64} />
                        </div>
                        <p className="text-chef-accent text-xs font-bold uppercase tracking-widest mb-1">Predictive Engine</p>
                        <h3 className="text-xl font-bold text-white mb-1">It's almost {nextMeal} time.</h3>
                        <p className="text-sm text-gray-400 mb-4">Based on your recent heavy workout, I suggest:</p>
                        
                        <div className="flex items-center gap-3 bg-chef-800/50 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
                            <div className="w-10 h-10 rounded-full bg-chef-primary/20 flex items-center justify-center text-chef-primary">
                                <UtensilsIcon size={18} />
                            </div>
                            <div>
                                <p className="font-bold text-white text-sm">{suggestion}</p>
                                <p className="text-[10px] text-gray-500">High Protein • 20m Prep</p>
                            </div>
                            <button className="ml-auto p-2 bg-white text-black rounded-lg hover:scale-105 transition-transform">
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>

                    {/* AI Insights Stack */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-500 uppercase">Pattern Recognition</h4>
                        {insights.map(insight => (
                            <div key={insight.id} className="flex gap-3 p-3 rounded-xl bg-chef-800/30 border border-chef-800 hover:bg-chef-800/50 transition-colors">
                                <div className={`shrink-0 w-1 rounded-full ${insight.type === 'warning' ? 'bg-red-500' : 'bg-chef-success'}`}></div>
                                <div>
                                    <p className="text-xs font-bold text-white mb-0.5">{insight.type === 'warning' ? 'Energy Crash Detected' : 'Habit Formed'}</p>
                                    <p className="text-xs text-gray-400 leading-relaxed">{insight.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Smart Automation */}
                    <div className="p-4 rounded-xl border border-chef-800 bg-black/40">
                         <div className="flex items-center justify-between mb-3">
                             <span className="text-sm font-bold text-white">Kitchen Inventory</span>
                             <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded border border-red-500/20">3 Items Low</span>
                         </div>
                         <button 
                            onClick={handleSmartOrder}
                            disabled={orderingState !== 'idle'}
                            className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                                orderingState === 'ordered' 
                                ? 'bg-green-500 text-black' 
                                : orderingState === 'processing' 
                                    ? 'bg-chef-800 text-gray-400' 
                                    : 'bg-chef-primary text-white hover:bg-red-600'
                            }`}
                         >
                             {orderingState === 'idle' && <><ShoppingCart size={16} /> Auto-Order via Instamart</>}
                             {orderingState === 'processing' && <><Activity size={16} className="animate-spin" /> Syncing...</>}
                             {orderingState === 'ordered' && <><Award size={16} /> Order Placed</>}
                         </button>
                    </div>
                </>
            )}

            {/* --- TAB: BIO-SYNC (Gut & Mood) --- */}
            {activeTab === 'biometrics' && (
                <>
                   {/* Gut Health Gauge */}
                   <div className="bg-chef-800/20 rounded-2xl p-6 border border-chef-800 text-center relative overflow-hidden">
                       <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>
                       <h3 className="text-3xl font-bold text-white mb-1">84<span className="text-sm text-gray-500 font-normal">/100</span></h3>
                       <p className="text-xs text-chef-muted uppercase tracking-widest mb-4">Gut Health Score</p>
                       <p className="text-xs text-gray-400">Your microbiome diversity is improving. Fermented foods on Tuesday had a positive impact.</p>
                   </div>

                   {/* Food Mood Graph */}
                   <div className="bg-black/40 rounded-2xl p-4 border border-chef-800">
                       <div className="flex items-center justify-between mb-2">
                           <h4 className="text-sm font-bold text-white">Food-Mood Correlation</h4>
                           <span className="text-[10px] text-gray-500">Last 7 Days</span>
                       </div>
                       {renderMoodGraph()}
                       <p className="mt-3 text-[10px] text-gray-400 border-l-2 border-chef-accent pl-2 italic">
                           "High sugar intake on Wednesday correlated with a 40% drop in energy by 3PM."
                       </p>
                   </div>

                   {/* Weight Log Small */}
                   <form onSubmit={handleWeightSubmit} className="flex items-center gap-2 p-3 bg-chef-800/30 rounded-xl border border-chef-800">
                       <div className="p-2 bg-chef-primary/10 rounded-lg text-chef-primary"><Activity size={16} /></div>
                       <input 
                           type="number" 
                           step="0.1" 
                           placeholder="Log Weight (kg)" 
                           value={newWeight}
                           onChange={(e) => setNewWeight(e.target.value)}
                           className="bg-transparent text-sm text-white focus:outline-none flex-1" 
                        />
                       <button type="submit" className="text-xs font-bold bg-chef-800 px-3 py-1.5 rounded border border-gray-700 hover:border-white transition-colors">LOG</button>
                   </form>
                </>
            )}

            {/* --- TAB: SCHEDULE (Weekly Plan) --- */}
            {activeTab === 'schedule' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <h3 className="text-lg font-bold text-white">This Week</h3>
                        <button className="text-[10px] text-chef-accent flex items-center gap-1 hover:text-white transition-colors">
                            <Sparkles size={10} /> REGENERATE
                        </button>
                    </div>

                    {weeklyPlan.map((day, i) => (
                        <div key={i} className="flex gap-4 group">
                            <div className="flex flex-col items-center pt-1">
                                <span className="text-[10px] font-bold text-gray-500 uppercase">{day.day}</span>
                                <div className="w-px h-full bg-chef-800 my-1 group-last:hidden"></div>
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="p-3 bg-chef-800/30 border border-chef-800 rounded-xl hover:border-chef-accent/50 transition-colors cursor-pointer">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-[10px] font-bold text-chef-primary uppercase bg-chef-primary/10 px-1.5 py-0.5 rounded">{day.mealType}</span>
                                        {day.isOrdered ? (
                                            <span className="text-[10px] text-green-500 flex items-center gap-1"><Award size={10} /> Ingredients Ready</span>
                                        ) : (
                                            <span className="text-[10px] text-gray-600">Pending Order</span>
                                        )}
                                    </div>
                                    <h4 className="font-bold text-gray-200 text-sm">{day.recipeName}</h4>
                                    <p className="text-[10px] text-gray-500 mt-1">{day.calories} kcal • High Fiber</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

const UtensilsIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
);

export default PersonalPlanPanel;