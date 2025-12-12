
import React, { useState } from 'react';
import { 
  X, Calendar, ShoppingCart, DollarSign, Brain, 
  Bell, Check, Plus, TrendingUp, TrendingDown, 
  ArrowRight, FileText, PieChart, Utensils, Package, AlertCircle
} from 'lucide-react';
import { WeeklyPlanItem, Expense, GroceryItem, AgentNotification, Insight, Ingredient } from '../types';

interface AgentDashboardProps {
  onClose: () => void;
  weeklyPlan: WeeklyPlanItem[];
  expenses: Expense[];
  groceries: GroceryItem[];
  notifications: AgentNotification[];
  insights: Insight[];
  inventory: Ingredient[];
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ 
  onClose, weeklyPlan, expenses, groceries, notifications, insights, inventory 
}) => {
  const [activeTab, setActiveTab] = useState<'hub' | 'stock' | 'plan' | 'supply' | 'wealth'>('hub');
  
  // Finance Calcs
  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const budgetLimit = 500; // Mock weekly budget
  const budgetPercent = (totalSpent / budgetLimit) * 100;

  // Grocery Calcs
  const pendingGroceries = groceries.filter(g => !g.isPurchased).length;

  const getExpiryStatus = (dateStr: string) => {
      const today = new Date();
      const expiry = new Date(dateStr);
      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return { color: 'text-red-600', label: 'EXPIRED', bg: 'bg-red-500/10' };
      if (diffDays <= 2) return { color: 'text-red-400', label: `${diffDays} days left`, bg: 'bg-red-500/10' };
      if (diffDays <= 5) return { color: 'text-yellow-400', label: `${diffDays} days left`, bg: 'bg-yellow-500/10' };
      return { color: 'text-green-400', label: 'Fresh', bg: 'bg-green-500/10' };
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-[60] flex justify-end backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0a0a0b] h-full border-l border-chef-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header - Agent Identity */}
        <div className="p-4 border-b border-chef-800 bg-chef-800/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
              <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-chef-primary to-chef-accent flex items-center justify-center text-white shadow-lg shadow-chef-primary/20">
                      <Brain size={20} />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#0a0a0b] rounded-full animate-pulse"></div>
              </div>
              <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">MEAL.OS AGENT</h2>
                  <p className="text-[10px] text-chef-muted font-mono uppercase">Proactive Life Companion</p>
              </div>
          </div>
          <button onClick={onClose} className="text-chef-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-5 p-2 gap-1 border-b border-chef-800/50">
            {[
                { id: 'hub', icon: FileText, label: 'HUB' },
                { id: 'stock', icon: Package, label: 'STOCK' },
                { id: 'plan', icon: Calendar, label: 'PLAN' },
                { id: 'supply', icon: ShoppingCart, label: 'SHOP' },
                { id: 'wealth', icon: DollarSign, label: '$$$' },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex flex-col items-center justify-center gap-1 py-3 rounded-lg transition-all ${
                        activeTab === tab.id 
                        ? 'bg-chef-800 text-white border border-chef-700 shadow-sm' 
                        : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                    }`}
                >
                    <tab.icon size={16} />
                    <span className="text-[9px] font-bold tracking-wider">{tab.label}</span>
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">

            {/* --- HUB TAB --- */}
            {activeTab === 'hub' && (
                <>
                    {/* Weekly Briefing Card */}
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-chef-900 to-black border border-chef-800 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <PieChart size={80} />
                        </div>
                        <h3 className="text-xs font-bold text-chef-accent uppercase tracking-widest mb-2">Weekly Briefing</h3>
                        <div className="flex gap-6 mb-4">
                            <div>
                                <p className="text-2xl font-black text-white">88%</p>
                                <p className="text-[10px] text-gray-500">Nutrition Score</p>
                            </div>
                            <div>
                                <p className="text-2xl font-black text-white">${totalSpent}</p>
                                <p className="text-[10px] text-gray-500">Spent this week</p>
                            </div>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed border-l-2 border-chef-primary pl-3">
                            "You're under budget by 12%. Protein intake is optimal. Recommendation: Increase fiber intake for the weekend."
                        </p>
                    </div>

                    {/* Active Reminders */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Reminders</h4>
                             <button className="text-[10px] text-chef-primary font-bold flex items-center gap-1"><Plus size={10}/> ADD</button>
                        </div>
                        <div className="space-y-2">
                            {notifications.map(notif => (
                                <div key={notif.id} className="flex items-center gap-3 p-3 rounded-xl bg-chef-800/30 border border-chef-800">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                                        <Bell size={14} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-white">{notif.title}</p>
                                        <p className="text-[10px] text-gray-500 font-mono">{notif.time}</p>
                                    </div>
                                    <button className="text-gray-600 hover:text-white"><Check size={16}/></button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Insights */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">MealOS Observations</h4>
                        <div className="space-y-2">
                             {insights.map(insight => (
                                <div key={insight.id} className="p-3 rounded-xl bg-chef-800/30 border border-white/5 text-xs text-gray-300">
                                    {insight.text}
                                </div>
                             ))}
                        </div>
                    </div>
                </>
            )}

             {/* --- STOCK TAB (Inventory) --- */}
             {activeTab === 'stock' && (
                <div className="space-y-4">
                     <div className="p-4 rounded-xl bg-chef-800/30 border border-chef-800">
                         <h4 className="text-sm font-bold text-white mb-1">Smart Kitchen Inventory</h4>
                         <p className="text-[10px] text-gray-500">Tracking {inventory.length} items. 2 Expiring soon.</p>
                     </div>

                     <div className="space-y-2">
                         {inventory.map(item => {
                             const status = getExpiryStatus(item.expiryDate);
                             return (
                                 <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                                     <div className="flex items-center gap-3">
                                         <div className="w-8 h-8 rounded bg-black/50 flex items-center justify-center text-gray-400">
                                             {item.category === 'Dairy' ? <div className="text-blue-400">🥛</div> : 
                                              item.category === 'Produce' ? <div className="text-green-400">🥬</div> :
                                              item.category === 'Meat' ? <div className="text-red-400">🥩</div> : <div>🥫</div>}
                                         </div>
                                         <div>
                                             <p className="text-sm font-bold text-gray-200">{item.name}</p>
                                             <p className="text-[10px] text-gray-500">{item.quantity} &bull; {item.category}</p>
                                         </div>
                                     </div>
                                     <div className={`px-2 py-1 rounded text-[10px] font-bold border border-white/5 ${status.bg} ${status.color}`}>
                                         {status.label}
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                     
                     <button className="w-full py-3 rounded-xl border border-dashed border-chef-700 text-chef-muted hover:text-white hover:border-chef-accent hover:bg-chef-accent/5 transition-all text-xs font-bold flex items-center justify-center gap-2">
                         <Plus size={14} /> Manually Add Item
                     </button>
                </div>
            )}

            {/* --- PLAN TAB --- */}
            {activeTab === 'plan' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <h3 className="text-lg font-bold text-white">Meal Schedule</h3>
                        <button className="text-[10px] text-chef-accent flex items-center gap-1 hover:text-white transition-colors">
                            <Brain size={10} /> AUTO-PLAN WEEK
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
                                        <span className="text-[10px] text-gray-500">{day.calories} kcal</span>
                                    </div>
                                    <h4 className="font-bold text-gray-200 text-sm">{day.recipeName}</h4>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* --- SUPPLY TAB (Groceries) --- */}
            {activeTab === 'supply' && (
                <div className="space-y-4">
                     <div className="p-4 rounded-xl bg-green-900/10 border border-green-500/20 flex items-center justify-between">
                         <div>
                             <h4 className="text-sm font-bold text-green-400">Smart Schedule</h4>
                             <p className="text-[10px] text-gray-400">{pendingGroceries} items pending purchase</p>
                         </div>
                         <button className="px-3 py-1.5 bg-green-500 text-black text-xs font-bold rounded-lg hover:bg-green-400 transition-colors">
                             ORDER NOW
                         </button>
                     </div>

                     <div className="space-y-1">
                         {groceries.map(item => (
                             <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
                                 <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${item.isPurchased ? 'bg-chef-primary border-chef-primary text-white' : 'border-gray-600'}`}>
                                     {item.isPurchased && <Check size={12} />}
                                 </div>
                                 <div className={`flex-1 ${item.isPurchased ? 'opacity-50 line-through' : ''}`}>
                                     <p className="text-sm font-medium text-gray-200">{item.name}</p>
                                     <p className="text-[10px] text-gray-600">{item.category}</p>
                                 </div>
                             </div>
                         ))}
                     </div>
                </div>
            )}

            {/* --- WEALTH TAB (Finance) --- */}
            {activeTab === 'wealth' && (
                <div className="space-y-6">
                    {/* Budget Meter */}
                    <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Weekly Food Budget</p>
                        <h3 className="text-3xl font-black text-white mb-4">${totalSpent} <span className="text-lg text-gray-600 font-normal">/ ${budgetLimit}</span></h3>
                        <div className="h-2 w-full bg-chef-800 rounded-full overflow-hidden">
                            <div 
                                className={`h-full rounded-full ${budgetPercent > 90 ? 'bg-red-500' : 'bg-chef-accent'}`} 
                                style={{ width: `${Math.min(budgetPercent, 100)}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Transactions */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Recent Transactions</h4>
                        <div className="space-y-3">
                            {expenses.map(exp => (
                                <div key={exp.id} className="flex items-center justify-between p-3 rounded-xl bg-chef-800/20 border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-chef-800 flex items-center justify-center text-gray-400">
                                            {exp.category === 'Groceries' ? <ShoppingCart size={14}/> : <Utensils size={14}/>}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-200">{exp.item}</p>
                                            <p className="text-[10px] text-gray-500">{exp.date} &bull; {exp.category}</p>
                                        </div>
                                    </div>
                                    <span className="text-sm font-bold text-white">-${exp.amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
