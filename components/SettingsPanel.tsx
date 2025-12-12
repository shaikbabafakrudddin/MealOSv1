
import React, { useState } from 'react';
import { X, User, Moon, Sun, LogOut, Shield, Smartphone, Bell, BrainCircuit, Zap, AlertTriangle, Clock } from 'lucide-react';
import { UserMemory } from '../types';

interface SettingsPanelProps {
  onClose: () => void;
  memory: UserMemory;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose, memory, isDarkMode, onToggleTheme }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'neural'>('neural');

  return (
    <div className="fixed inset-0 bg-black/60 z-[70] flex justify-end backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#121214] h-full border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex gap-4">
               <button 
                onClick={() => setActiveTab('neural')}
                className={`text-sm font-bold transition-colors ${activeTab === 'neural' ? 'text-chef-accent' : 'text-gray-500'}`}
               >
                   NEURAL CORE
               </button>
               <button 
                onClick={() => setActiveTab('profile')}
                className={`text-sm font-bold transition-colors ${activeTab === 'profile' ? 'text-white' : 'text-gray-500'}`}
               >
                   PROFILE
               </button>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            
            {activeTab === 'neural' && (
                <div className="p-6 space-y-6">
                    <div className="bg-chef-800/30 border border-chef-accent/20 rounded-xl p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-chef-accent/10 flex items-center justify-center text-chef-accent">
                            <BrainCircuit size={20} />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm">Memory Active</h3>
                            <p className="text-[10px] text-gray-500">Learning from interactions...</p>
                        </div>
                    </div>

                    {/* Spice Tolerance */}
                    <div>
                        <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Spice Tolerance</h4>
                        <div className="flex items-center gap-1">
                            {['Low', 'Medium', 'High', 'Insane'].map((level) => (
                                <div key={level} className={`flex-1 h-2 rounded-full ${memory.spiceTolerance === level ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-gray-800'}`}></div>
                            ))}
                        </div>
                        <p className="text-right text-xs font-bold text-red-500 mt-1">{memory.spiceTolerance}</p>
                    </div>

                    {/* Likes/Dislikes */}
                    <div className="space-y-4">
                        <div>
                            <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider flex items-center gap-1"><Zap size={12}/> Favorites</h4>
                            <div className="flex flex-wrap gap-2">
                                {memory.favoriteSnacks.map(snack => (
                                    <span key={snack} className="px-2 py-1 rounded-md bg-chef-800 text-xs text-gray-300 border border-white/5">{snack}</span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider flex items-center gap-1"><AlertTriangle size={12}/> Gut Triggers</h4>
                            <div className="flex flex-wrap gap-2">
                                {memory.gutTriggers.map(trigger => (
                                    <span key={trigger} className="px-2 py-1 rounded-md bg-red-900/20 text-red-400 text-xs border border-red-500/20">{trigger}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                     {/* Eating Schedule */}
                     <div>
                        <h4 className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider flex items-center gap-1"><Clock size={12}/> Routine</h4>
                        <div className="bg-chef-800/30 rounded-xl p-3 space-y-2 border border-white/5">
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>Breakfast</span>
                                <span className="text-white font-mono">{memory.typicalEatingTimes.breakfast}</span>
                            </div>
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>Lunch</span>
                                <span className="text-white font-mono">{memory.typicalEatingTimes.lunch}</span>
                            </div>
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>Dinner</span>
                                <span className="text-white font-mono">{memory.typicalEatingTimes.dinner}</span>
                            </div>
                        </div>
                     </div>
                </div>
            )}

            {activeTab === 'profile' && (
                <div className="p-6 space-y-2">
                     <div 
                        onClick={onToggleTheme}
                        className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors"
                     >
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                                {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-white">Appearance</p>
                                <p className="text-xs text-gray-500">{isDarkMode ? 'Dark Mode Active' : 'Light Mode Active'}</p>
                            </div>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${isDarkMode ? 'bg-chef-primary' : 'bg-gray-600'}`}>
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${isDarkMode ? 'right-1' : 'left-1'}`}></div>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400"><Bell size={18} /></div>
                            <div>
                                <p className="text-sm font-medium text-white">Notifications</p>
                                <p className="text-xs text-gray-500">Timer alerts on</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group cursor-pointer hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-green-500/20 text-green-400"><Shield size={18} /></div>
                            <div>
                                <p className="text-sm font-medium text-white">Privacy & Data</p>
                                <p className="text-xs text-gray-500">Local storage only</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5">
            <button className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors font-medium text-sm">
                <LogOut size={16} />
                Log Out
            </button>
            <p className="text-center text-[10px] text-gray-600 mt-4">ChefOS v2.4.0 (Hackathon Build)</p>
        </div>

      </div>
    </div>
  );
};

export default SettingsPanel;
